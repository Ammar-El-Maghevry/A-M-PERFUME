package com.amperfume.api.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank @Size(max = 128) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String fullName,
        @Pattern(regexp = Rules.PHONE_OR_EMPTY, message = Rules.PHONE_MESSAGE) String phone
) {}
