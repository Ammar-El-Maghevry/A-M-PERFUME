package com.amperfume.api.service;

import com.amperfume.api.audit.AuditAction;
import com.amperfume.api.audit.AuditEntry;
import com.amperfume.api.audit.AuditRepository;
import com.amperfume.api.audit.AuditService;
import com.amperfume.api.dto.request.*;
import com.amperfume.api.dto.response.FileUploadResponse;
import com.amperfume.api.dto.response.OrderResponse;
import com.amperfume.api.entity.*;
import com.amperfume.api.enums.OrderStatus;
import com.amperfume.api.enums.PaymentMethod;
import com.amperfume.api.enums.Role;
import com.amperfume.api.exception.BadRequestException;
import com.amperfume.api.repository.*;
import com.amperfume.api.security.UserPrincipal;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.ImportAutoConfiguration;
import org.springframework.boot.jackson.autoconfigure.JacksonAutoConfiguration;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.context.annotation.Import;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Prices, stock and status are decided by the database and the server, whatever the request says. */
@DataJpaTest(properties = {"spring.jpa.hibernate.ddl-auto=create-drop", "spring.sql.init.mode=never"})
@AutoConfigureTestDatabase
@ImportAutoConfiguration(JacksonAutoConfiguration.class)
@Import({AuditService.class, OrderService.class, CartService.class, ProductService.class})
@Transactional(propagation = Propagation.NOT_SUPPORTED)
class OrderRulesTest {

    @Autowired OrderService orders;
    @Autowired CartService carts;
    @Autowired ProductService products;
    @Autowired OrderRepository orderRepository;
    @Autowired ProductRepository productRepository;
    @Autowired CategoryRepository categoryRepository;
    @Autowired CartItemRepository cartItemRepository;
    @Autowired UserRepository userRepository;
    @Autowired SiteSettingsRepository settings;
    @Autowired AuditRepository audit;
    @MockitoBean NotificationService notifications;
    @MockitoBean FileStorageService files;

    Category category;
    Product perfume;

    @BeforeEach
    void setUp() {
        category = categoryRepository.save(Category.builder().slug("test").nameFr("T").nameAr("T").nameEn("T").position(1).build());
        perfume = product("one", 10);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
        orderRepository.deleteAll();
        cartItemRepository.deleteAll();
        productRepository.deleteAll();
        categoryRepository.deleteAll();
        userRepository.deleteAll();
        settings.deleteAll();
    }

    @Test
    void totalComesFromTheDatabaseWithTheDeliveryFee() {
        fee("150");
        OrderResponse o = order(perfume, 3);
        assertThat(o.subtotal()).isEqualByComparingTo("3000");
        assertThat(o.shipping()).isEqualByComparingTo("150");
        assertThat(o.total()).isEqualByComparingTo("3150");
        assertThat(stock(perfume)).isEqualTo(7);
    }

    @Test
    void aWrongDeliveryFeeSettingNeverLowersTheTotal() {
        fee("-500");
        assertThat(order(perfume, 1).total()).isEqualByComparingTo("1000");
    }

    @Test
    void refusesQuantitiesThatAreNotSensible() {
        Product plenty = product("plenty", 1000);
        for (Integer q : new Integer[]{null, 0, -1, OrderService.MAX_QUANTITY + 1, Integer.MAX_VALUE}) {
            assertThatThrownBy(() -> order(plenty, q)).isInstanceOf(BadRequestException.class);
        }
        // Two lines whose sum would not fit in an int.
        assertThatThrownBy(() -> orders.createOrder(request(List.of(
                item(plenty, Integer.MAX_VALUE), item(plenty, Integer.MAX_VALUE))))).isInstanceOf(BadRequestException.class);
        assertThatThrownBy(() -> orders.createOrder(request(List.of(
                item(plenty, OrderService.MAX_QUANTITY), item(plenty, 1))))).isInstanceOf(BadRequestException.class);
        assertThat(stock(plenty)).isEqualTo(1000);
        assertThat(orderRepository.count()).isZero();
    }

    @Test
    void cartQuantityCannotOverflow() {
        User user = user();
        carts.addItem(user.getId(), new CartItemRequest(perfume.getId(), 2));
        assertThatThrownBy(() -> carts.addItem(user.getId(), new CartItemRequest(perfume.getId(), Integer.MAX_VALUE)))
                .isInstanceOf(BadRequestException.class);
        assertThatThrownBy(() -> carts.updateQuantity(user.getId(), perfume.getId(), new CartItemQuantityRequest(-3)))
                .isInstanceOf(BadRequestException.class);
        assertThat(carts.getCart(user.getId()).items().get(0).quantity()).isEqualTo(2);
    }

    @Test
    void aFailedOrderTakesNoStock() {
        Product scarce = product("scarce", 1);
        assertThatThrownBy(() -> orders.createOrder(request(List.of(item(perfume, 2), item(scarce, 2)))))
                .isInstanceOf(BadRequestException.class);
        assertThat(stock(perfume)).isEqualTo(10);
        assertThat(stock(scarce)).isEqualTo(1);
    }

    @Test
    void simultaneousOrdersNeverSellMoreThanTheStock() throws Exception {
        Product last = product("last", 3);
        int sold = together(8, () -> order(last, 1));
        assertThat(sold).isEqualTo(3);
        assertThat(stock(last)).isZero();
        assertThat(orderRepository.count()).isEqualTo(3);
    }

    @Test
    void simultaneousCheckoutsOfOneCartMakeOneOrder() throws Exception {
        User user = user();
        carts.addItem(user.getId(), new CartItemRequest(perfume.getId(), 2));
        int placed = together(4, () -> {
            signIn(user);
            try {
                return orders.createOrder(request(null));
            } finally {
                SecurityContextHolder.clearContext();
            }
        });
        assertThat(placed).isEqualTo(1);
        assertThat(stock(perfume)).isEqualTo(8);
    }

    @Test
    void statusMovesOnlyAlongAllowedSteps() {
        Long id = order(perfume, 1).id();
        for (OrderStatus s : List.of(OrderStatus.PENDING_VERIFICATION, OrderStatus.PREPARING, OrderStatus.SHIPPED, OrderStatus.DELIVERED)) {
            assertThatThrownBy(() -> move(id, s)).isInstanceOf(BadRequestException.class);
        }
        for (OrderStatus s : List.of(OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.SHIPPED, OrderStatus.DELIVERED)) {
            assertThat(move(id, s).status()).isEqualTo(s);
        }
        for (OrderStatus s : OrderStatus.values()) {
            assertThatThrownBy(() -> move(id, s)).isInstanceOf(BadRequestException.class);
        }
        assertThat(stock(perfume)).isEqualTo(9);
    }

    @Test
    void everyAdminDecisionOnAnOrderIsRecordedOnce() {
        Long id = order(perfume, 1).id();
        orders.adminConfirm(id);
        move(id, OrderStatus.CANCELLED);
        assertThatThrownBy(() -> move(id, OrderStatus.DELIVERED)).isInstanceOf(BadRequestException.class);
        List<AuditEntry> entries = audit.findAllByOrderByIdDesc(org.springframework.data.domain.Pageable.unpaged()).stream()
                .filter(e -> e.getAction() == AuditAction.ORDER_STATUS_CHANGED && id.equals(e.getTargetId())).toList();
        assertThat(entries).extracting(AuditEntry::getOldValue, AuditEntry::getNewValue).containsExactly(
                org.assertj.core.groups.Tuple.tuple("CONFIRMED", "CANCELLED"),
                org.assertj.core.groups.Tuple.tuple("PENDING_VERIFICATION", "CONFIRMED"));
        products.softDelete(perfume.getId());
        assertThat(audit.findAllByOrderByIdDesc(org.springframework.data.domain.Pageable.unpaged()).getContent().get(0).getAction())
                .isEqualTo(AuditAction.PRODUCT_VISIBILITY_CHANGED);
    }

    @Test
    void addingAndEditingAPerfumeIsRecordedWithOldAndNewValues() {
        Long id = products.create(perfumeRequest("1000", 5, true)).id();
        products.update(id, perfumeRequest("1200", 3, false));
        List<AuditEntry> entries = audit.findAllByOrderByIdDesc(org.springframework.data.domain.Pageable.unpaged()).stream()
                .filter(e -> e.getAction().name().startsWith("PRODUCT_") && id.equals(e.getTargetId())).toList();
        assertThat(entries).extracting(e -> e.getAction() + " " + e.getOldValue() + " " + e.getNewValue()).containsExactlyInAnyOrder(
                "PRODUCT_CREATED null null", "PRODUCT_PRICE_CHANGED null 1000", "PRODUCT_STOCK_CHANGED null 5",
                "PRODUCT_UPDATED null null", "PRODUCT_PRICE_CHANGED 1000.00 1200", "PRODUCT_STOCK_CHANGED 5 3",
                "PRODUCT_VISIBILITY_CHANGED true false");
    }

    private ProductRequest perfumeRequest(String price, int stock, boolean active) {
        return new ProductRequest(null, "AUDIT-1", category.getId(), "A", "A", "A", null, null, null, new BigDecimal(price), stock,
                null, null, null, null, null, null, null, null, null, null, null, false, active);
    }

    @Test
    void stockComesBackOnlyOnce() throws Exception {
        Long id = order(perfume, 4).id();
        assertThat(stock(perfume)).isEqualTo(6);
        int done = together(6, () -> move(id, OrderStatus.CANCELLED));
        assertThat(done).isEqualTo(1);
        assertThat(stock(perfume)).isEqualTo(10);
        assertThatThrownBy(() -> orders.adminReject(id, new RejectOrderRequest("again"))).isInstanceOf(BadRequestException.class);
        assertThat(stock(perfume)).isEqualTo(10);

        Long rejected = order(perfume, 2).id();
        orders.adminReject(rejected, new RejectOrderRequest("no transfer"));
        assertThatThrownBy(() -> move(rejected, OrderStatus.CANCELLED)).isInstanceOf(BadRequestException.class);
        assertThat(stock(perfume)).isEqualTo(10);
    }

    @Test
    void hidingAPerfumeKeepsTheStockThatOrdersTook() {
        order(perfume, 1);
        products.softDelete(perfume.getId());
        assertThat(stock(perfume)).isEqualTo(9);
        assertThatThrownBy(() -> order(perfume, 1)).isInstanceOf(BadRequestException.class);
    }

    @Test
    void pricesMustBePositiveAndReasonable() {
        for (String p : List.of("0", "-1", "1.001", "99999999")) {
            assertThatThrownBy(() -> products.validatePrice(new BigDecimal(p))).isInstanceOf(BadRequestException.class);
        }
        assertThat(products.validatePrice(new BigDecimal("1200.50"))).isEqualByComparingTo("1200.5");
    }

    @Test
    void orderNumbersAreRandom() {
        String a = order(perfume, 1).orderNumber();
        String b = order(perfume, 1).orderNumber();
        assertThat(a).matches("AM-\\d{6}-[A-Z2-9]{6}").isNotEqualTo(b);
    }

    @Test
    void proofCanBeSentOnlyWhileTheOrderWaits() {
        MockMultipartFile picture = new MockMultipartFile("file", "p.jpg", "image/jpeg", new byte[]{1});
        when(files.upload(any(), eq("proofs"))).thenReturn(new FileUploadResponse("https://example.test/p.jpg", "p1", "jpg", 1, 1, 1L));
        Long id = order(perfume, 1).id();
        assertThat(orders.uploadProof(id, picture).proofUrl()).isEqualTo("https://example.test/p.jpg");
        move(id, OrderStatus.CONFIRMED);
        assertThatThrownBy(() -> orders.uploadProof(id, picture)).isInstanceOf(BadRequestException.class);
        verify(files, never()).delete("p1");
    }

    @Test
    void aProofIsDroppedWhenTheOrderIsDecidedDuringTheUpload() {
        Long id = order(perfume, 1).id();
        when(files.upload(any(), eq("proofs"))).thenAnswer(call -> {
            together(1, () -> move(id, OrderStatus.CONFIRMED));
            return new FileUploadResponse("https://example.test/late.jpg", "late", "jpg", 1, 1, 1L);
        });
        MockMultipartFile picture = new MockMultipartFile("file", "p.jpg", "image/jpeg", new byte[]{1});
        assertThatThrownBy(() -> orders.uploadProof(id, picture)).isInstanceOf(BadRequestException.class);
        verify(files).delete("late");
        OrderResponse now = orders.adminGet(id);
        assertThat(now.status()).isEqualTo(OrderStatus.CONFIRMED);
        assertThat(now.proofUrl()).isNull();
    }

    /** Runs the same task on several threads at once and returns how many succeeded. Only a refusal counts as a failure. */
    private int together(int threads, Callable<?> task) throws Exception {
        CyclicBarrier start = new CyclicBarrier(threads);
        var pool = Executors.newFixedThreadPool(threads);
        try {
            List<Future<?>> all = new ArrayList<>();
            for (int i = 0; i < threads; i++) all.add(pool.submit(() -> {
                start.await();
                return task.call();
            }));
            int ok = 0;
            for (Future<?> f : all) {
                try {
                    f.get();
                    ok++;
                } catch (ExecutionException e) {
                    assertThat(e.getCause()).isInstanceOf(BadRequestException.class);
                }
            }
            return ok;
        } finally {
            pool.shutdownNow();
        }
    }

    private OrderResponse move(Long id, OrderStatus status) {
        return orders.adminUpdateStatus(id, new UpdateOrderStatusRequest(status, "test"));
    }

    private OrderResponse order(Product p, Integer quantity) {
        return orders.createOrder(request(List.of(item(p, quantity))));
    }

    private static CreateOrderRequest.GuestOrderItem item(Product p, Integer quantity) {
        return new CreateOrderRequest.GuestOrderItem(p.getId(), quantity);
    }

    private static CreateOrderRequest request(List<CreateOrderRequest.GuestOrderItem> items) {
        AddressRequest address = new AddressRequest(null, "Test Person", "22000000", "Nouakchott", "Centre", null, null, null, null);
        return new CreateOrderRequest("Test Person", "22000000", null, null, address, PaymentMethod.BANKILY, items, null);
    }

    private Product product(String slug, int stock) {
        return productRepository.save(Product.builder().slug(slug).sku(slug).category(category)
                .nameFr(slug).nameAr(slug).nameEn(slug).price(new BigDecimal("1000")).stock(stock).build());
    }

    private int stock(Product p) {
        return productRepository.findById(p.getId()).orElseThrow().getStock();
    }

    private void fee(String value) {
        settings.save(SiteSettings.builder().settingKey("shipping.fee").value(value).build());
    }

    private User user() {
        return userRepository.save(User.builder().fullName("Test Person").email("person@example.test").phone("22000000")
                .passwordHash("not-a-hash").role(Role.USER).active(true).build());
    }

    private static void signIn(User user) {
        UserPrincipal principal = new UserPrincipal(user);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities()));
    }
}
