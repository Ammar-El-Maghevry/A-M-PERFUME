package com.amperfume.api.service;

import com.amperfume.api.entity.Product;
import com.amperfume.api.exception.BadRequestException;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** The shop's search filters. Every value comes from the address bar, so each is checked here and then bound, never joined into a query. */
public final class ProductSpecifications {

    private static final int MAX_TEXT = 100;
    private static final BigDecimal MAX_PRICE = new BigDecimal("99999999.99");
    private static final char ESCAPE = '\\';

    private ProductSpecifications() {}

    public static Specification<Product> activeOnly() {
        return (root, q, cb) -> cb.isTrue(root.get("active"));
    }

    public static Specification<Product> categorySlug(String slug) {
        if (slug == null || slug.isBlank() || "all".equalsIgnoreCase(slug)) return Specification.unrestricted();
        String s = text("category", slug);
        return (root, q, cb) -> cb.equal(cb.lower(root.get("category").get("slug")), s);
    }

    public static Specification<Product> family(String family) {
        if (family == null || family.isBlank()) return Specification.unrestricted();
        String f = contains(text("family", family));
        return (root, q, cb) -> cb.like(cb.lower(root.get("family")), f, ESCAPE);
    }

    public static Specification<Product> minPrice(BigDecimal min) {
        if (min == null) return Specification.unrestricted();
        price("minPrice", min);
        return (root, q, cb) -> cb.greaterThanOrEqualTo(root.get("price"), min);
    }

    public static Specification<Product> maxPrice(BigDecimal max) {
        if (max == null) return Specification.unrestricted();
        price("maxPrice", max);
        return (root, q, cb) -> cb.lessThanOrEqualTo(root.get("price"), max);
    }

    public static Specification<Product> inStock(Boolean inStock) {
        if (inStock == null || !inStock) return Specification.unrestricted();
        return (root, q, cb) -> cb.greaterThan(root.get("stock"), 0);
    }

    public static Specification<Product> search(String term) {
        if (term == null || term.isBlank()) return Specification.unrestricted();
        String t = contains(text("search", term));
        return (root, q, cb) -> {
            List<Predicate> ors = new ArrayList<>();
            ors.add(cb.like(cb.lower(root.get("nameFr")), t, ESCAPE));
            ors.add(cb.like(cb.lower(root.get("nameAr")), t, ESCAPE));
            ors.add(cb.like(cb.lower(root.get("nameEn")), t, ESCAPE));
            ors.add(cb.like(cb.lower(root.get("sku")), t, ESCAPE));
            ors.add(cb.like(cb.lower(root.get("family")), t, ESCAPE));
            return cb.or(ors.toArray(new Predicate[0]));
        };
    }

    private static String text(String name, String value) {
        String v = value.strip();
        if (v.length() > MAX_TEXT || v.chars().anyMatch(Character::isISOControl)) {
            throw new BadRequestException("Invalid value for parameter '" + name + "'");
        }
        return v.toLowerCase(Locale.ROOT);
    }

    /** A % or _ typed by the visitor is searched for as that character, not as a wildcard. */
    private static String contains(String value) {
        return "%" + value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%";
    }

    /** The scale is bounded too: a tiny exponent would otherwise become a number millions of digits long. */
    private static void price(String name, BigDecimal value) {
        if (value.signum() < 0 || value.compareTo(MAX_PRICE) > 0 || Math.abs((long) value.scale()) > 10) {
            throw new BadRequestException("Invalid value for parameter '" + name + "'");
        }
    }
}
