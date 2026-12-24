package com.amperfume.api.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RejectOrderRequest(
        @NotBlank @Size(max = 500) @Pattern(regexp = Rules.TEXT, message = Rules.LINE_MESSAGE) String reason
) {}
