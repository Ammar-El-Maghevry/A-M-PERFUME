package com.amperfume.api.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public record ProductRequest(
        /** Turned into a safe slug by SlugUtil. */
        @Size(max = 120) String slug,
        /** Also names the product's image folder, so it cannot hold path characters. */
        @NotBlank @Size(max = 32) @Pattern(regexp = "[A-Za-z0-9_-]*", message = "must contain only letters, digits, hyphens and underscores") String sku,
        @NotNull @Positive Long categoryId,
        @NotBlank @Size(max = 191) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String nameFr,
        @NotBlank @Size(max = 191) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String nameAr,
        @NotBlank @Size(max = 191) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String nameEn,
        @Size(max = 255) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String tagline,
        @Size(max = 5000) @Pattern(regexp = Rules.TEXT, message = Rules.LINE_MESSAGE) String description,
        @Size(max = 64) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String family,
        @NotNull @DecimalMin(value = "0.0", inclusive = false) @Digits(integer = 7, fraction = 2) BigDecimal price,
        @NotNull @Min(0) @Max(1_000_000) Integer stock,
        @Size(max = 64) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String concentration,
        @Size(max = 32) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String size,
        @Size(max = 64) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String longevity,
        @Size(max = 64) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String sillage,
        /** 7 entries of 26 characters and their commas fit the 191 character column. */
        @Size(max = 7) List<@NotNull @Size(max = 26) @Pattern(regexp = Rules.LIST_ENTRY, message = Rules.LIST_ENTRY_MESSAGE) String> seasons,
        @Size(max = 7) List<@NotNull @Size(max = 26) @Pattern(regexp = Rules.LIST_ENTRY, message = Rules.LIST_ENTRY_MESSAGE) String> occasions,
        @Size(max = 30) List<@NotNull @Size(max = 64) @Pattern(regexp = Rules.LIST_ENTRY, message = Rules.LIST_ENTRY_MESSAGE) String> topNotes,
        @Size(max = 30) List<@NotNull @Size(max = 64) @Pattern(regexp = Rules.LIST_ENTRY, message = Rules.LIST_ENTRY_MESSAGE) String> heartNotes,
        @Size(max = 30) List<@NotNull @Size(max = 64) @Pattern(regexp = Rules.LIST_ENTRY, message = Rules.LIST_ENTRY_MESSAGE) String> baseNotes,
        /** The hue is a name and the accent a hex colour: both reach the page's styles. */
        @Size(max = 32) @Pattern(regexp = "[A-Za-z0-9-]*", message = "must be a colour name") String hue,
        @Pattern(regexp = "|#[0-9A-Fa-f]{3,8}", message = "must be a hex colour") String accent,
        Boolean limitedEdition,
        Boolean active
) {}
