package com.amperfume.api.controller;

import com.amperfume.api.dto.request.CreateOrderRequest;
import com.amperfume.api.dto.response.CustomerOrderResponse;
import com.amperfume.api.dto.response.OrderResponse;
import com.amperfume.api.dto.response.PageResponse;
import com.amperfume.api.exception.NotFoundException;
import com.amperfume.api.exception.UnauthorizedException;
import com.amperfume.api.security.OrderAccessTokenService;
import com.amperfume.api.security.SecurityUtils;
import com.amperfume.api.security.UserPrincipal;
import com.amperfume.api.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import jakarta.validation.constraints.Max;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private static final String ORDER_TOKEN_HEADER = "X-Order-Token";

    private final OrderService orderService;
    private final OrderAccessTokenService orderAccessTokens;

    @PostMapping
    public ResponseEntity<CustomerOrderResponse> create(@Valid @RequestBody CreateOrderRequest req,
                                                        @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String signIn) {
        refuseEndedSession(signIn);
        OrderResponse created = orderService.createOrder(req);
        String token = created.guest() ? orderAccessTokens.issue(created.id()) : null;
        return ResponseEntity.status(201).body(CustomerOrderResponse.from(created, token));
    }

    @PostMapping(value = "/{id}/proof", consumes = "multipart/form-data")
    public CustomerOrderResponse uploadProof(@PathVariable Long id,
                                             @RequestParam("file") MultipartFile file,
                                             @RequestHeader(value = ORDER_TOKEN_HEADER, required = false) String orderToken,
                                             @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String signIn) {
        requireOrderAccess(id, orderToken, signIn);
        return CustomerOrderResponse.from(orderService.uploadProof(id, file));
    }

    @GetMapping("/my")
    public PageResponse<CustomerOrderResponse> myOrders(@RequestParam(defaultValue = "0") @Max(1000) int page,
                                                        @RequestParam(defaultValue = "20") int size) {
        PageResponse<OrderResponse> p = orderService.myOrders(SecurityUtils.currentUserId(), page, size);
        return new PageResponse<>(p.content().stream().map(CustomerOrderResponse::from).toList(),
                p.page(), p.size(), p.totalElements(), p.totalPages(), p.last());
    }

    @GetMapping("/my/{id}")
    public CustomerOrderResponse myOrder(@PathVariable Long id) {
        return CustomerOrderResponse.from(orderService.myOrder(SecurityUtils.currentUserId(), id));
    }

    @PutMapping("/my/{id}/cancel")
    public CustomerOrderResponse cancelMyOrder(@PathVariable Long id) {
        return CustomerOrderResponse.from(orderService.cancelMyOrder(SecurityUtils.currentUserId(), id));
    }

    /** The guest who placed the order (signed token) or the signed-in owner; anyone else gets the same 404. */
    private void requireOrderAccess(Long id, String orderToken, String signIn) {
        if (orderAccessTokens.isValid(id, orderToken)) return;
        refuseEndedSession(signIn);
        Long userId = SecurityUtils.currentUser().map(UserPrincipal::getId)
                .orElseThrow(() -> new NotFoundException("Order not found"));
        orderService.myOrder(userId, id);
    }

    /** These routes are open to guests, so an expired sign-in must be told apart from none: the app then refreshes it. */
    private static void refuseEndedSession(String signIn) {
        if (signIn != null && SecurityUtils.currentUser().isEmpty()) throw new UnauthorizedException("Invalid or expired token");
    }
}
