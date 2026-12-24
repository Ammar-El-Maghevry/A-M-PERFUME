package com.amperfume.api.dto.request;

import com.amperfume.api.enums.OrderStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateOrderStatusRequest(
        @NotNull OrderStatus status,
        @Size(max = 500) @Pattern(regexp = Rules.TEXT, message = Rules.LINE_MESSAGE) String note
) {}
