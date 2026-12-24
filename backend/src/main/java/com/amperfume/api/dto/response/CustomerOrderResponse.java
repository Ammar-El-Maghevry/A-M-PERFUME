package com.amperfume.api.dto.response;

import com.amperfume.api.enums.OrderStatus;
import com.amperfume.api.enums.PaymentMethod;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * What a customer may see of their own order. Leaves out the internal user id, who changed
 * the status and the staff notes, which stay in {@link OrderResponse} for the admin.
 */
public record CustomerOrderResponse(
        Long id,
        String orderNumber,
        String customerName,
        String customerPhone,
        String customerEmail,
        String city,
        String neighborhood,
        String details,
        BigDecimal lat,
        BigDecimal lng,
        PaymentMethod paymentMethod,
        OrderStatus status,
        BigDecimal subtotal,
        BigDecimal shipping,
        BigDecimal total,
        String proofUrl,
        String proofNote,
        String rejectionReason,
        List<OrderItemResponse> items,
        List<StatusStep> history,
        Instant createdAt,
        /** Returned once, when a guest creates an order. Send it as X-Order-Token to upload the proof. */
        @JsonInclude(JsonInclude.Include.NON_NULL) String accessToken
) {
    public record StatusStep(OrderStatus status, Instant at) {}

    public static CustomerOrderResponse from(OrderResponse o) {
        return from(o, null);
    }

    public static CustomerOrderResponse from(OrderResponse o, String accessToken) {
        return new CustomerOrderResponse(
                o.id(), o.orderNumber(), o.customerName(), o.customerPhone(), o.customerEmail(),
                o.city(), o.neighborhood(), o.details(), o.lat(), o.lng(),
                o.paymentMethod(), o.status(), o.subtotal(), o.shipping(), o.total(),
                o.proofUrl(), o.proofNote(), o.rejectionReason(), o.items(),
                o.history().stream().map(h -> new StatusStep(h.status(), h.at())).toList(),
                o.createdAt(), accessToken);
    }
}
