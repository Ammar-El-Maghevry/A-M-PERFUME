package com.amperfume.api.service;

import com.amperfume.api.audit.AuditService;
import com.amperfume.api.dto.request.AddressRequest;
import com.amperfume.api.dto.request.CreateOrderRequest;
import com.amperfume.api.dto.request.RejectOrderRequest;
import com.amperfume.api.dto.request.UpdateOrderStatusRequest;
import com.amperfume.api.dto.response.FileUploadResponse;
import com.amperfume.api.dto.response.OrderResponse;
import com.amperfume.api.dto.response.PageResponse;
import com.amperfume.api.entity.*;
import com.amperfume.api.enums.OrderStatus;
import com.amperfume.api.exception.BadRequestException;
import com.amperfume.api.exception.NotFoundException;
import com.amperfume.api.repository.*;
import com.amperfume.api.security.SecurityUtils;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final CartItemRepository cartItemRepository;
    private final AddressRepository addressRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final FileStorageService fileStorageService;
    private final ObjectMapper objectMapper;
    private final OrderItemRepository orderItemRepository;
    private final EntityManager entityManager;
    private final SiteSettingsRepository siteSettingsRepository;
    private final AuditService auditService;

    /** The most of one perfume in one order. */
    static final int MAX_QUANTITY = 20;
    private static final int MAX_LINES = 60;
    private static final int MAX_DETAILS = 1000;
    /** The largest amount the price columns can hold. */
    private static final BigDecimal MAX_TOTAL = new BigDecimal("99999999.99");

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String NUMBER_LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

    /** Where each status may go next. Delivered, rejected and cancelled orders are final. */
    private static final Map<OrderStatus, Set<OrderStatus>> NEXT = Map.of(
            OrderStatus.PENDING_VERIFICATION, Set.of(OrderStatus.CONFIRMED, OrderStatus.REJECTED, OrderStatus.CANCELLED),
            OrderStatus.CONFIRMED, Set.of(OrderStatus.PREPARING, OrderStatus.CANCELLED),
            OrderStatus.PREPARING, Set.of(OrderStatus.SHIPPED, OrderStatus.CANCELLED),
            OrderStatus.SHIPPED, Set.of(OrderStatus.DELIVERED, OrderStatus.CANCELLED));

    @Transactional
    public OrderResponse createOrder(CreateOrderRequest req) {
        var principal = SecurityUtils.currentUser().orElse(null);
        User user = principal == null ? null
                : userRepository.findById(principal.getId())
                .orElseThrow(() -> new NotFoundException("User not found"));

        List<OrderLine> lines = resolveLines(user, req);
        if (lines.isEmpty()) throw new BadRequestException("Order must contain at least one item");

        BigDecimal subtotal = lines.stream()
                .map(l -> l.product.getPrice().multiply(BigDecimal.valueOf(l.quantity)))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal shipping = deliveryFee();
        BigDecimal total = subtotal.add(shipping);
        if (total.compareTo(MAX_TOTAL) > 0) throw new BadRequestException("Order total is too large");

        Address address = resolveAddress(user, req);

        String customerName = pickCustomerName(user, req, address);
        String customerPhone = pickCustomerPhone(user, req, address);
        String customerEmail = pickCustomerEmail(user, req);
        if (customerName == null || customerName.isBlank())
            throw new BadRequestException("Customer name is required");
        if (customerPhone == null || customerPhone.isBlank())
            throw new BadRequestException("Customer phone is required");

        Order order = Order.builder()
                .orderNumber(generateOrderNumber())
                .user(user)
                .customerName(customerName)
                .customerPhone(customerPhone)
                .customerEmail(customerEmail)
                .guest(user == null)
                .city(address.getCity())
                .neighborhood(address.getNeighborhood())
                .details(address.getDetails())
                .lat(address.getLat())
                .lng(address.getLng())
                .addressSnapshot(snapshotAddress(address))
                .paymentMethod(req.paymentMethod())
                .status(OrderStatus.PENDING_VERIFICATION)
                .subtotal(subtotal)
                .shipping(shipping)
                .total(total)
                .proofNote(req.proofNote())
                .build();

        for (OrderLine line : lines) {
            Product p = line.product;
            BigDecimal lineTotal = p.getPrice().multiply(BigDecimal.valueOf(line.quantity));
            order.getItems().add(OrderItem.builder()
                    .order(order)
                    .product(p)
                    .productName(p.getNameFr())
                    .productSku(p.getSku())
                    .size(p.getSize())
                    .concentration(p.getConcentration())
                    .unitPrice(p.getPrice())
                    .quantity(line.quantity)
                    .lineTotal(lineTotal)
                    .build());
            if (orderItemRepository.takeStock(p.getId(), line.quantity) == 0) {
                throw new BadRequestException("Insufficient stock for " + p.getNameFr());
            }
        }

        order.getHistory().add(OrderStatusHistory.builder()
                .order(order)
                .status(OrderStatus.PENDING_VERIFICATION)
                .changedBy(user == null ? "guest" : "user")
                .build());

        Order saved = orderRepository.save(order);

        if (user != null) {
            int removed = cartItemRepository.deleteByUserId(user.getId());
            // A cart sent twice at the same moment is already empty the second time: undo that order.
            if (fromCart(req) && removed == 0) throw new BadRequestException("This cart has already been ordered");
        }

        try { notificationService.notifyAdminsNewOrder(saved); } catch (Exception ex) {
            log.warn("Failed to notify admins for order {}: {}", saved.getOrderNumber(), ex.getMessage());
        }
        return OrderResponse.from(saved);
    }

    @Transactional
    public OrderResponse uploadProof(Long orderId, MultipartFile file) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new NotFoundException("Order not found: " + orderId));
        requirePendingProof(order);
        FileUploadResponse uploaded = fileStorageService.upload(file, "proofs");
        try {
            // The shop may have confirmed or rejected the order during the upload.
            entityManager.clear();
            order = orderRepository.findForUpdate(orderId)
                    .orElseThrow(() -> new NotFoundException("Order not found: " + orderId));
            requirePendingProof(order);
        } catch (RuntimeException ex) {
            fileStorageService.delete(uploaded.publicId());
            throw ex;
        }
        String replaced = order.getProofPublicId();
        order.setProofUrl(uploaded.url());
        order.setProofPublicId(uploaded.publicId());
        OrderResponse response = OrderResponse.from(orderRepository.saveAndFlush(order));
        fileStorageService.delete(replaced);
        return response;
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> myOrders(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50));
        Page<Order> result = orderRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        return PageResponse.from(result, OrderResponse::from);
    }

    @Transactional(readOnly = true)
    public OrderResponse myOrder(Long userId, Long id) {
        Order o = orderRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new NotFoundException("Order not found"));
        return OrderResponse.from(o);
    }

    @Transactional
    public OrderResponse cancelMyOrder(Long userId, Long id) {
        Order o = orderRepository.findOwnForUpdate(id, userId)
                .orElseThrow(() -> new NotFoundException("Order not found"));
        if (o.getStatus() != OrderStatus.PENDING_VERIFICATION) {
            throw new BadRequestException("Only pending orders can be cancelled");
        }
        applyStatus(o, OrderStatus.CANCELLED, null, "user");
        return OrderResponse.from(orderRepository.save(o));
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> adminList(OrderStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Order> result = (status == null)
                ? orderRepository.findAllByOrderByCreatedAtDesc(pageable)
                : orderRepository.findByStatus(status, pageable);
        return PageResponse.from(result, OrderResponse::from);
    }

    @Transactional(readOnly = true)
    public OrderResponse adminGet(Long id) {
        return OrderResponse.from(orderRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Order not found: " + id)));
    }

    @Transactional
    public OrderResponse adminConfirm(Long id) {
        Order o = orderRepository.findForUpdate(id)
                .orElseThrow(() -> new NotFoundException("Order not found: " + id));
        if (o.getStatus() != OrderStatus.PENDING_VERIFICATION) {
            throw new BadRequestException("Order cannot be confirmed from status " + o.getStatus());
        }
        applyAdminStatus(o, OrderStatus.CONFIRMED, "Payment confirmed");
        Order saved = orderRepository.save(o);
        notificationService.notifyOrderUpdate(saved);
        return OrderResponse.from(saved);
    }

    @Transactional
    public OrderResponse adminReject(Long id, RejectOrderRequest req) {
        Order o = orderRepository.findForUpdate(id)
                .orElseThrow(() -> new NotFoundException("Order not found: " + id));
        if (o.getStatus() != OrderStatus.PENDING_VERIFICATION) {
            throw new BadRequestException("Order cannot be rejected from status " + o.getStatus());
        }
        o.setRejectionReason(req.reason());
        applyAdminStatus(o, OrderStatus.REJECTED, req.reason());
        Order saved = orderRepository.save(o);
        notificationService.notifyOrderUpdate(saved);
        return OrderResponse.from(saved);
    }

    @Transactional
    public OrderResponse adminUpdateStatus(Long id, UpdateOrderStatusRequest req) {
        Order o = orderRepository.findForUpdate(id)
                .orElseThrow(() -> new NotFoundException("Order not found: " + id));
        if (req.status() == OrderStatus.REJECTED) o.setRejectionReason(req.note());
        applyAdminStatus(o, req.status(), req.note());
        Order saved = orderRepository.save(o);
        notificationService.notifyOrderUpdate(saved);
        return OrderResponse.from(saved);
    }

    /** Random, so an order number tells nothing about other orders and two orders never get the same one. */
    public String generateOrderNumber() {
        while (true) {
            StringBuilder tail = new StringBuilder();
            for (int i = 0; i < 6; i++) tail.append(NUMBER_LETTERS.charAt(RANDOM.nextInt(NUMBER_LETTERS.length())));
            String number = "AM-" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyMMdd")) + "-" + tail;
            if (!orderRepository.existsByOrderNumber(number)) return number;
        }
    }

    private void requirePendingProof(Order order) {
        if (order.getStatus() != OrderStatus.PENDING_VERIFICATION) {
            throw new BadRequestException("The proof can no longer be changed");
        }
    }

    /** The fee set by the shop. A missing or wrong setting counts as no fee, so customers can still order. */
    private BigDecimal deliveryFee() {
        String value = siteSettingsRepository.findBySettingKey("shipping.fee").map(SiteSettings::getValue).orElse(null);
        if (value == null || value.isBlank()) return BigDecimal.ZERO;
        if (value.trim().matches("\\d{1,7}(\\.\\d{1,2})?")) return new BigDecimal(value.trim());
        log.error("The shipping.fee setting is not a valid amount, so orders are taken without a delivery fee");
        return BigDecimal.ZERO;
    }

    private void applyAdminStatus(Order o, OrderStatus status, String note) {
        OrderStatus before = o.getStatus();
        applyStatus(o, status, note, "admin");
        auditService.orderStatusChanged(o.getId(), before, status);
    }

    private void applyStatus(Order o, OrderStatus status, String note, String changedBy) {
        if (!NEXT.getOrDefault(o.getStatus(), Set.of()).contains(status)) {
            throw new BadRequestException("Order cannot go from " + o.getStatus() + " to " + status);
        }
        if (status == OrderStatus.REJECTED || status == OrderStatus.CANCELLED) restoreStock(o);
        o.setStatus(status);
        o.getHistory().add(OrderStatusHistory.builder()
                .order(o).status(status).note(note).changedBy(changedBy).build());
    }

    /** Runs once per order: rejected and cancelled are final, and the order is locked while its status changes. */
    private void restoreStock(Order o) {
        // Always in the same order, so two transactions never wait for each other.
        o.getItems().stream()
                .filter(item -> item.getProduct() != null)
                .sorted(Comparator.comparing((OrderItem item) -> item.getProduct().getId()))
                .forEach(item -> orderItemRepository.returnStock(item.getProduct().getId(), item.getQuantity()));
    }

    private static boolean fromCart(CreateOrderRequest req) {
        return req.items() == null || req.items().isEmpty();
    }

    private List<OrderLine> resolveLines(User user, CreateOrderRequest req) {
        if (user != null && fromCart(req)) {
            return cartItemRepository.findByUserIdWithProduct(user.getId()).stream()
                    .sorted(Comparator.comparing((CartItem ci) -> ci.getProduct().getId()))
                    .map(ci -> {
                        ensureCanFulfill(ci.getProduct(), ci.getQuantity());
                        return new OrderLine(ci.getProduct(), ci.getQuantity());
                    })
                    .toList();
        }
        if (fromCart(req)) throw new BadRequestException("Order items are required");
        if (req.items().size() > MAX_LINES) throw new BadRequestException("Too many items");
        // Coalesce duplicates by productId, in id order so two orders never wait for each other's stock.
        Map<Long, Integer> merged = new TreeMap<>();
        for (var it : req.items()) {
            if (it == null || it.productId() == null) throw new BadRequestException("Order item is incomplete");
            int already = merged.getOrDefault(it.productId(), 0);
            merged.put(it.productId(), already + checkedQuantity(it.quantity(), already));
        }
        List<OrderLine> lines = new ArrayList<>();
        for (Map.Entry<Long, Integer> e : merged.entrySet()) {
            Product p = productRepository.findById(e.getKey())
                    .orElseThrow(() -> new NotFoundException("Product not found: " + e.getKey()));
            ensureCanFulfill(p, e.getValue());
            lines.add(new OrderLine(p, e.getValue()));
        }
        return lines;
    }

    /** The quantity, once it is known to be whole, positive and small enough together with what is already there. */
    static int checkedQuantity(Integer quantity, int already) {
        if (quantity == null || quantity < 1 || quantity > MAX_QUANTITY - already) {
            throw new BadRequestException("Quantity must be between 1 and " + MAX_QUANTITY + " per product");
        }
        return quantity;
    }

    private void ensureCanFulfill(Product p, int qty) {
        checkedQuantity(qty, 0);
        if (!p.isActive()) throw new BadRequestException("Product unavailable: " + p.getSku());
        if (p.getPrice() == null || p.getPrice().signum() <= 0) throw new BadRequestException("Product has no price: " + p.getSku());
        if (p.getStock() < qty) {
            throw new BadRequestException("Insufficient stock for " + p.getNameFr()
                    + " (have " + p.getStock() + ", need " + qty + ")");
        }
    }

    private Address resolveAddress(User user, CreateOrderRequest req) {
        if (req.addressId() != null) {
            if (user == null) throw new BadRequestException("Guests cannot reference a saved address");
            return addressRepository.findByIdAndUserId(req.addressId(), user.getId())
                    .orElseThrow(() -> new NotFoundException("Address not found"));
        }
        AddressRequest na = req.newAddress();
        if (na == null) throw new BadRequestException("Address is required");
        if (na.details() != null && na.details().length() > MAX_DETAILS) throw new BadRequestException("Address details are too long");
        if (outside(na.lat(), 90) || outside(na.lng(), 180)) throw new BadRequestException("Location is not valid");
        return Address.builder()
                .label(na.label())
                .fullName(na.fullName())
                .phone(na.phone())
                .city(na.city())
                .neighborhood(na.neighborhood())
                .details(na.details())
                .lat(na.lat())
                .lng(na.lng())
                .build();
    }

    private static boolean outside(BigDecimal degrees, int limit) {
        return degrees != null && degrees.abs().compareTo(BigDecimal.valueOf(limit)) > 0;
    }

    private String pickCustomerName(User user, CreateOrderRequest req, Address addr) {
        if (req.guestName() != null && !req.guestName().isBlank()) return req.guestName().trim();
        if (addr != null && addr.getFullName() != null) return addr.getFullName();
        return user == null ? null : user.getFullName();
    }

    private String pickCustomerPhone(User user, CreateOrderRequest req, Address addr) {
        if (req.guestPhone() != null && !req.guestPhone().isBlank()) return req.guestPhone().trim();
        if (addr != null && addr.getPhone() != null) return addr.getPhone();
        return user == null ? null : user.getPhone();
    }

    private String pickCustomerEmail(User user, CreateOrderRequest req) {
        if (req.guestEmail() != null && !req.guestEmail().isBlank()) return req.guestEmail().trim();
        return user == null ? null : user.getEmail();
    }

    private String snapshotAddress(Address address) {
        try {
            Map<String, Object> snap = new HashMap<>();
            snap.put("label", address.getLabel());
            snap.put("fullName", address.getFullName());
            snap.put("phone", address.getPhone());
            snap.put("city", address.getCity());
            snap.put("neighborhood", address.getNeighborhood());
            snap.put("details", address.getDetails());
            snap.put("lat", address.getLat());
            snap.put("lng", address.getLng());
            return objectMapper.writeValueAsString(snap);
        } catch (Exception ex) {
            log.warn("Failed to serialise address snapshot: {}", ex.getMessage());
            return null;
        }
    }

    private record OrderLine(Product product, int quantity) {}
}
