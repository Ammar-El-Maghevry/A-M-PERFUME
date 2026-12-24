package com.amperfume.api.service;

import java.text.Normalizer;
import java.util.Locale;

public final class SlugUtil {

    /** Leaves room in the 128 character column for the number added to a repeated slug. */
    private static final int MAX_LENGTH = 110;

    private SlugUtil() {}

    public static String slugify(String input) {
        if (input == null) return "";
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "");
        String slug = normalized.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
        if (slug.length() > MAX_LENGTH) slug = slug.substring(0, MAX_LENGTH).replaceAll("-+$", "");
        return slug.isEmpty() ? "item" : slug;
    }
}
