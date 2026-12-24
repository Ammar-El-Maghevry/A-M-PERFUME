package com.amperfume.api.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.EnvironmentPostProcessor;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.env.ConfigurableEnvironment;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Configuration
@ConfigurationProperties(prefix = "app")
@Getter
@Setter
public class AppProperties {
    private String baseUrl;
    private Cors cors = new Cors();
    private Jwt jwt = new Jwt();
    private Admin admin = new Admin();
    private Seed seed = new Seed();
    private Cloudinary cloudinary = new Cloudinary();

    @Getter @Setter public static class Cors {
        private List<String> allowedOrigins = List.of();
        private List<String> allowedOriginPatterns = List.of();
    }

    @Getter @Setter public static class Jwt {
        private String secret;
        private long accessTokenTtlMinutes = 15;
        private long refreshTokenTtlDays = 7;
    }

    /** The first administrator, created only when the database has none. */
    @Getter @Setter public static class Admin {
        private String email;
        private String password;
    }

    @Getter @Setter public static class Seed {
        /** Invented products, categories and settings. Development only. */
        private boolean sampleData = false;
    }

    @Getter @Setter public static class Cloudinary {
        private String cloudName;
        private String apiKey;
        private String apiSecret;
        private String folder = "amperfume";
    }

    /**
     * Stops the application before any bean or database connection exists when its settings are
     * unsafe. Everything except the explicit dev profile is held to the production rules, so a
     * forgotten profile fails closed. Messages name the setting and never contain its value.
     *
     * <p>Registered in META-INF/spring.factories.
     */
    public static class StartupGuard implements EnvironmentPostProcessor, Ordered {

        private static final Set<String> LOCAL_DB_HOSTS =
                Set.of("localhost", "127.0.0.1", "[::1]", "postgres");
        private static final Set<String> PRIVILEGED_DB_USERS =
                Set.of("postgres", "root", "sa", "admin", "amperfume_owner");
        private static final List<String> PLACEHOLDER_WORDS =
                List.of("secret", "password", "change", "example", "amperfume", "am-perfume", "admin", "your_");
        private static final Pattern PG_HOSTS = Pattern.compile("^jdbc:postgresql://([^/?]+)");
        private static final int MIN_SECRET_BYTES = 32;
        private static final int MIN_ADMIN_PASSWORD = 14;
        /** bcrypt ignores everything after 72 bytes. */
        private static final int MAX_ADMIN_PASSWORD_BYTES = 72;

        @Override
        public int getOrder() {
            return Ordered.LOWEST_PRECEDENCE;
        }

        @Override
        public void postProcessEnvironment(ConfigurableEnvironment env, SpringApplication application) {
            List<String> problems = check(env);
            if (!problems.isEmpty()) {
                throw new IllegalStateException("Refusing to start, unsafe configuration:\n - "
                        + String.join("\n - ", problems)
                        + "\nSee backend/db/README.md and backend/db/production.env.example.");
            }
        }

        static List<String> check(ConfigurableEnvironment env) {
            List<String> problems = new ArrayList<>();
            List<String> profiles = Arrays.asList(env.getActiveProfiles());
            boolean dev = profiles.contains("dev");
            if (dev && profiles.contains("prod")) {
                problems.add("SPRING_PROFILES_ACTIVE: dev and prod cannot be used together");
            }
            checkAdmin(env, problems);
            if (dev) {
                checkDevDatabaseIsLocal(env, problems);
                return problems;
            }
            checkJwtSecret(env, problems);
            checkDatabase(env, problems);
            checkDevToolsAreOff(env, problems);
            return problems;
        }

        private static void checkAdmin(ConfigurableEnvironment env, List<String> problems) {
            String email = value(env, "app.admin.email");
            String password = value(env, "app.admin.password");
            if (email.isBlank() && password.isBlank()) return;
            if (email.isBlank() || password.isBlank()) {
                problems.add("ADMIN_EMAIL and ADMIN_PASSWORD: set both, or neither");
                return;
            }
            if (!email.trim().matches("[^@\\s]+@[^@\\s]+\\.[^@\\s]+")) {
                problems.add("ADMIN_EMAIL: not an e-mail address");
            }
            if (password.length() < MIN_ADMIN_PASSWORD
                    || password.getBytes(StandardCharsets.UTF_8).length > MAX_ADMIN_PASSWORD_BYTES) {
                problems.add("ADMIN_PASSWORD: use " + MIN_ADMIN_PASSWORD + " to "
                        + MAX_ADMIN_PASSWORD_BYTES + " characters");
            } else if (guessable(password) || sharesText(password, email)) {
                problems.add("ADMIN_PASSWORD: looks like a placeholder or repeats part of the e-mail");
            }
        }

        private static void checkJwtSecret(ConfigurableEnvironment env, List<String> problems) {
            String secret = value(env, "app.jwt.secret");
            if (secret.isBlank()) {
                problems.add("JWT_SECRET: required");
            } else if (secret.getBytes(StandardCharsets.UTF_8).length < MIN_SECRET_BYTES || guessable(secret)) {
                problems.add("JWT_SECRET: too short or a placeholder, use a random value of at least "
                        + MIN_SECRET_BYTES + " bytes");
            }
        }

        private static void checkDatabase(ConfigurableEnvironment env, List<String> problems) {
            String url = value(env, "spring.datasource.url").trim();
            if (url.isEmpty()) {
                problems.add("DATABASE_URL: required");
            } else if (!url.startsWith("jdbc:postgresql:")) {
                problems.add("DATABASE_URL: must be a jdbc:postgresql: address");
            } else if (!verifiesTls(url)) {
                problems.add("DATABASE_URL: must contain sslmode=verify-full and a validating certificate check");
            }
            // The driver prefers a sign-in written in the address, which would skip the checks below.
            if (Pattern.compile("[?&](user|password)=", Pattern.CASE_INSENSITIVE).matcher(url).find()) {
                problems.add("DATABASE_URL: must not contain a user or password, use DB_USERNAME and DB_PASSWORD");
            }

            String user = value(env, "spring.datasource.username").trim().toLowerCase(Locale.ROOT);
            // Some hosted poolers write the role as role.project
            String role = user.contains(".") ? user.substring(0, user.indexOf('.')) : user;
            if (role.isEmpty()) {
                problems.add("DB_USERNAME: required");
            } else if (PRIVILEGED_DB_USERS.contains(role)) {
                problems.add("DB_USERNAME: use the restricted application role, not an administrator or the schema owner");
            }

            String password = value(env, "spring.datasource.password");
            if (password.isBlank()) {
                problems.add("DB_PASSWORD: required");
            } else if (password.length() < 16 || password.equalsIgnoreCase(user) || guessable(password)) {
                problems.add("DB_PASSWORD: too short or a placeholder, use a random value of at least 16 characters");
            }
        }

        private static boolean verifiesTls(String url) {
            int q = url.indexOf('?');
            if (q < 0) return false;
            boolean verifyFull = false;
            for (String param : url.substring(q + 1).split("&")) {
                String p = param.toLowerCase(Locale.ROOT);
                if (p.startsWith("sslmode=")) {
                    // The driver ignores a name in other letters, such as sslMode, and connects without TLS.
                    if (!param.equals("sslmode=verify-full")) return false;
                    verifyFull = true;
                }
                if (p.startsWith("sslfactory=") && p.contains("nonvalidating")) return false;
            }
            return verifyFull;
        }

        private static void checkDevToolsAreOff(ConfigurableEnvironment env, List<String> problems) {
            for (String key : List.of("spring.h2.console.enabled", "springdoc.api-docs.enabled",
                    "springdoc.swagger-ui.enabled", "spring.jpa.generate-ddl", "app.seed.sample-data",
                    "app.public-api-docs")) {
                if (!value(env, key).isBlank() && !value(env, key).trim().equalsIgnoreCase("false")) {
                    problems.add(key + ": only allowed with the dev profile");
                }
            }
            for (String key : List.of("spring.jpa.hibernate.ddl-auto",
                    "spring.jpa.properties.hibernate.hbm2ddl.auto")) {
                String ddl = value(env, key).trim().toLowerCase(Locale.ROOT);
                if (!Set.of("", "none", "validate").contains(ddl)) {
                    problems.add(key + ": must be validate, the schema comes from backend/db");
                }
            }
        }

        /** Sample data and automatic schema changes must never reach a real database. */
        private static void checkDevDatabaseIsLocal(ConfigurableEnvironment env, List<String> problems) {
            String url = value(env, "spring.datasource.url").trim();
            if (url.startsWith("jdbc:h2:mem:")) return;
            Matcher m = PG_HOSTS.matcher(url);
            if (m.find()) {
                boolean local = Arrays.stream(m.group(1).split(","))
                        .map(host -> host.replaceFirst(":\\d+$", "").toLowerCase(Locale.ROOT))
                        .allMatch(LOCAL_DB_HOSTS::contains);
                if (local) return;
            }
            problems.add("DATABASE_URL: the dev profile only accepts a database on this machine");
        }

        private static boolean guessable(String s) {
            String lower = s.toLowerCase(Locale.ROOT);
            return PLACEHOLDER_WORDS.stream().anyMatch(lower::contains) || s.chars().distinct().count() < 8;
        }

        private static boolean sharesText(String password, String email) {
            String p = password.toLowerCase(Locale.ROOT);
            String e = email.toLowerCase(Locale.ROOT);
            for (int i = 0; i + 6 <= e.length(); i++) {
                if (p.contains(e.substring(i, i + 6))) return true;
            }
            return false;
        }

        private static String value(ConfigurableEnvironment env, String key) {
            String v = env.getProperty(key);
            return v == null ? "" : v;
        }
    }
}
