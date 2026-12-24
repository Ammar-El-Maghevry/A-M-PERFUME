package com.amperfume.api.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record AddressRequest(
        @Size(max = 64) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String label,
        @NotBlank @Size(max = 128) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String fullName,
        @NotBlank @Pattern(regexp = Rules.PHONE, message = Rules.PHONE_MESSAGE) String phone,
        @NotBlank @Size(max = 64) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String city,
        @NotBlank @Size(max = 128) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String neighborhood,
        @Size(max = 1000) @Pattern(regexp = Rules.TEXT, message = Rules.LINE_MESSAGE) String details,
        @DecimalMin("-90") @DecimalMax("90") @Digits(integer = 2, fraction = 20) BigDecimal lat,
        @DecimalMin("-180") @DecimalMax("180") @Digits(integer = 3, fraction = 20) BigDecimal lng,
        Boolean isDefault
) {}
