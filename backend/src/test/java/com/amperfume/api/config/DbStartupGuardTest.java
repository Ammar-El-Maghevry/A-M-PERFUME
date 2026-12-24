package com.amperfume.api.config;

import com.amperfume.api.ApiApplication;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.core.env.Environment;

import java.util.HashMap;
import java.util.Map;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Production must refuse to start without real values, before it opens the database. All values are invented. */
class DbStartupGuardTest {

    private static final String JWT = "f3b1c97e5a2048d6b7e90c1d4f8a6325";
    private static final String DB_PASSWORD = "q7Zt-49vLx-2mKwR-8"; // secret-scan:allow
    private static final String TLS_URL = "jdbc:postgresql://db.test:5432/shop?sslmode=verify-full";

    /** No beans: shows that the settings alone pass the guard, without a database. */
    static class Empty {}

    private static Map<String, String> valid() {
        Map<String, String> v = new HashMap<>();
        v.put("DATABASE_URL", TLS_URL);
        v.put("DB_USERNAME", "amperfume_app");
        v.put("DB_PASSWORD", DB_PASSWORD);
        v.put("JWT_SECRET", JWT);
        return v;
    }

    private static String[] args(String profile, Map<String, String> values) {
        return Stream.concat(
                Stream.of("--spring.profiles.active=" + profile, "--spring.main.banner-mode=off"),
                values.entrySet().stream().map(e -> "--" + e.getKey() + "=" + e.getValue())
        ).toArray(String[]::new);
    }

    private static void refused(String profile, Map<String, String> values, String setting) {
        assertThatThrownBy(() -> {
            try (var ctx = new SpringApplicationBuilder(ApiApplication.class)
                    .web(WebApplicationType.NONE).run(args(profile, values))) {
                throw new AssertionError("The application started");
            }
        }).isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Refusing to start")
                .hasMessageContaining(setting);
    }

    private static Environment accepted(String profile, Map<String, String> values) {
        try (var ctx = new SpringApplicationBuilder(Empty.class)
                .web(WebApplicationType.NONE).run(args(profile, values))) {
            return ctx.getEnvironment();
        }
    }

    @Test
    void acceptsRealValues() {
        Environment env = accepted("prod", valid());
        assertThat(env.getProperty("spring.jpa.hibernate.ddl-auto")).isEqualTo("validate");
        assertThat(env.getProperty("spring.sql.init.mode")).isEqualTo("never");
        assertThat(env.getProperty("spring.h2.console.enabled")).isEqualTo("false");
        assertThat(env.getProperty("springdoc.api-docs.enabled")).isEqualTo("false");
        assertThat(env.getProperty("springdoc.swagger-ui.enabled")).isEqualTo("false");
        assertThat(env.getProperty("app.seed.sample-data")).isEqualTo("false");
        assertThat(env.getProperty("app.cors.allowed-origin-patterns")).isEmpty();
    }

    @ParameterizedTest
    @CsvSource({"DATABASE_URL", "DB_USERNAME", "DB_PASSWORD", "JWT_SECRET"})
    void refusesAMissingValue(String name) {
        Map<String, String> v = valid();
        v.remove(name);
        refused("prod", v, name + ": required");
    }

    @Test
    void refusesToStartWhenNoProfileIsChosen() {
        // The profile of src/test/resources is left out, as in a packaged application.
        Map<String, String> v = new HashMap<>();
        v.put("spring.config.location", "classpath:/application.yml");
        refused("", v, "JWT_SECRET: required");
    }

    @ParameterizedTest
    @CsvSource({
            "JWT_SECRET, tooshort",
            "JWT_SECRET, amperfume_placeholder_value_long_enough_1234",
            "JWT_SECRET, aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
            "DB_PASSWORD, postgres",
            "DB_USERNAME, postgres",
            "DB_USERNAME, postgres.project",
            "DB_USERNAME, amperfume_owner",
            "DATABASE_URL, jdbc:h2:mem:shop",
            "DATABASE_URL, jdbc:postgresql://db.test/shop",
            "DATABASE_URL, jdbc:postgresql://db.test/shop?sslmode=require",
            "DATABASE_URL, jdbc:postgresql://db.test/shop?sslmode=verify-full&sslmode=disable",
            "DATABASE_URL, jdbc:postgresql://db.test/shop?sslmode=verify-full&sslfactory=org.postgresql.ssl.NonValidatingFactory",
            "DATABASE_URL, jdbc:postgresql://db.test/shop?sslMode=verify-full",
            "DATABASE_URL, jdbc:postgresql://db.test/shop?sslmode=verify-full&user=postgres",
    })
    void refusesAnUnsafeValue(String name, String value) {
        Map<String, String> v = valid();
        v.put(name, value);
        refused("prod", v, name + ":");
    }

    @ParameterizedTest
    @CsvSource({
            "spring.h2.console.enabled, true",
            "springdoc.api-docs.enabled, true",
            "springdoc.swagger-ui.enabled, true",
            "app.seed.sample-data, true",
            "app.public-api-docs, true",
            "spring.jpa.generate-ddl, true",
            "spring.jpa.hibernate.ddl-auto, update",
            "spring.jpa.hibernate.ddl-auto, create-drop",
    })
    void refusesDevelopmentToolsInProduction(String name, String value) {
        Map<String, String> v = valid();
        v.put(name, value);
        refused("prod", v, name);
    }

    @Test
    void neverPrintsTheRefusedValue() {
        Map<String, String> v = valid();
        v.put("JWT_SECRET", "short-value-9182");
        v.put("DB_PASSWORD", "short-9183");
        assertThatThrownBy(() -> accepted("prod", v))
                .hasMessageNotContaining("9182").hasMessageNotContaining("9183");
    }

    @Test
    void checksTheFirstAdministrator() {
        Map<String, String> v = valid();
        v.put("ADMIN_EMAIL", "owner.person@shop.test");
        refused("prod", v, "set both, or neither");
        v.put("ADMIN_PASSWORD", "short");
        refused("prod", v, "ADMIN_PASSWORD");
        v.put("ADMIN_PASSWORD", "owner.person-and-more-1");
        refused("prod", v, "ADMIN_PASSWORD");
        v.put("ADMIN_PASSWORD", "x9".repeat(40));
        refused("prod", v, "ADMIN_PASSWORD");
        v.put("ADMIN_PASSWORD", "seven Blue kettles 42");
        accepted("prod", v);
    }

    @Test
    void devIsOnlyForThisMachine() {
        refused("dev,prod", valid(), "cannot be used together");
        refused("dev", Map.of("DATABASE_URL", TLS_URL), "only accepts a database on this machine");
        refused("dev", Map.of("DATABASE_URL", "jdbc:postgresql://localhost,db.test/shop"),
                "only accepts a database on this machine");
        accepted("dev", Map.of("DATABASE_URL", "jdbc:postgresql://localhost:5432/shop"));
    }

    @Test
    void devHasNoSharedSigningKey() {
        String first = accepted("dev", Map.of()).getProperty("app.jwt.secret");
        String second = accepted("dev", Map.of()).getProperty("app.jwt.secret");
        assertThat(first).hasSizeGreaterThanOrEqualTo(64).isNotEqualTo(second);
    }
}
