package com.amperfume.api.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
        @NotBlank @Size(max = 64) @Pattern(regexp = "[A-Za-z0-9-]*", message = Rules.SLUG_MESSAGE) String slug,
        @NotBlank @Size(max = 128) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String nameFr,
        @NotBlank @Size(max = 128) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String nameAr,
        @NotBlank @Size(max = 128) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String nameEn,
        @Min(0) @Max(10000) Integer position,
        Boolean active
) {}
