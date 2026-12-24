package com.amperfume.api.dto.request;

import com.amperfume.api.enums.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CreateOrderRequest(
        @Size(max = 128) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String guestName,
        @Pattern(regexp = Rules.PHONE_OR_EMPTY, message = Rules.PHONE_MESSAGE) String guestPhone,
        @Email @Size(max = 191) String guestEmail,
        @Positive Long addressId,
        @Valid AddressRequest newAddress,
        @NotNull PaymentMethod paymentMethod,
        /** Optional for logged-in users (uses cart). Guests must supply items. */
        @Size(max = 60) List<@NotNull @Valid GuestOrderItem> items,
        @Size(max = 191) @Pattern(regexp = Rules.TEXT, message = Rules.LINE_MESSAGE) String proofNote
) {
    public record GuestOrderItem(@NotNull @Positive Long productId,
                                 @NotNull @Min(1) @Max(20) Integer quantity) {}
}
