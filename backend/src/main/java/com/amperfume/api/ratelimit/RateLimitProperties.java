package com.amperfume.api.ratelimit;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

import java.time.Duration;
import java.util.List;

/**
 * Limits under {@code app.rate-limit}. Many customers share one address behind a mobile operator,
 * so the limits by address are wide and the limits by account or phone are narrow. An open customer
 * page refreshes its sign-in every 15 minutes, so that limit is the widest.
 *
 * @param trustedProxies addresses or ranges (CIDR) of our own reverse proxy. Empty means nobody is
 *                       believed about X-Forwarded-For and the connecting address is used.
 * @param maxEntries     most callers remembered for one rule, which bounds memory
 */
@ConfigurationProperties("app.rate-limit")
public record RateLimitProperties(
        @DefaultValue("true") boolean enabled,
        @DefaultValue List<String> trustedProxies,
        @DefaultValue("10000") int maxEntries,
        @DefaultValue("30/PT15M") Rule login,
        @DefaultValue("8/PT15M") Rule loginAccountAndAddress,
        @DefaultValue("100/PT1H") Rule loginAccount,
        @DefaultValue("60/PT1H") Rule register,
        @DefaultValue("600/PT15M") Rule refresh,
        @DefaultValue("10/PT15M") Rule changePassword,
        @DefaultValue("30/PT10M") Rule order,
        @DefaultValue("5/PT1H") Rule orderPhone,
        @DefaultValue("20/PT10M") Rule proof
) {
    /** Written as {@code requests/duration}, for example {@code 30/PT15M}. */
    public record Rule(int limit, Duration window) {
        public Rule {
            if (limit < 1 || window.toMillis() < 1000) {
                throw new IllegalArgumentException("A rate limit needs at least 1 request and 1 second");
            }
        }

        /** Used by Spring to read the short form. */
        public static Rule valueOf(String text) {
            String[] parts = text.trim().split("/", 2);
            if (parts.length != 2) throw new IllegalArgumentException("Expected requests/duration, for example 30/PT15M");
            return new Rule(Integer.parseInt(parts[0].trim()), Duration.parse(parts[1].trim()));
        }
    }
}
