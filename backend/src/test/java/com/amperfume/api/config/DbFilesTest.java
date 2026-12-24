package com.amperfume.api.config;

import com.amperfume.api.enums.NotificationType;
import com.amperfume.api.enums.OrderStatus;
import com.amperfume.api.enums.PaymentMethod;
import com.amperfume.api.enums.Role;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;

/** Reads the SQL, compose and Docker files, so a later edit cannot quietly undo their protections. */
class DbFilesTest {

    private static String read(String path) throws IOException {
        return Files.readString(Path.of(path));
    }

    private static Set<String> allowed(String sql, String constraint) {
        Matcher m = Pattern.compile("CONSTRAINT " + constraint + " CHECK \\(\\w+ IN \\(([^)]*)\\)").matcher(sql);
        assertThat(m.find()).as(constraint).isTrue();
        return Arrays.stream(m.group(1).split(",")).map(s -> s.trim().replace("'", "")).collect(Collectors.toSet());
    }

    private static Set<String> names(Enum<?>[] values) {
        return Arrays.stream(values).map(Enum::name).collect(Collectors.toSet());
    }

    @Test
    void schemaAcceptsExactlyTheEnumsOfTheCode() throws IOException {
        String sql = read("db/01_schema.sql");
        assertThat(allowed(sql, "ck_users_role")).isEqualTo(names(Role.values()));
        assertThat(allowed(sql, "ck_orders_status")).isEqualTo(names(OrderStatus.values()));
        assertThat(allowed(sql, "ck_history_status")).isEqualTo(names(OrderStatus.values()));
        assertThat(allowed(sql, "ck_orders_payment_method")).isEqualTo(names(PaymentMethod.values()));
        assertThat(allowed(sql, "ck_notifications_type")).isEqualTo(names(NotificationType.values()));
    }

    @Test
    void schemaRefusesNegativeNumbers() throws IOException {
        assertThat(read("db/01_schema.sql")).contains(
                "CHECK (price >= 0)", "CHECK (stock >= 0)",
                "CONSTRAINT ck_cart_items_quantity CHECK (quantity > 0)",
                "CONSTRAINT ck_order_items_quantity CHECK (quantity > 0)");
    }

    @Test
    void applicationRoleGetsOnlyRowRights() throws IOException {
        String grants = read("db/02_grants.sql").replaceAll("--.*", "");
        Matcher m = Pattern.compile("GRANT ([A-Z, ]+) ON").matcher(grants);
        int found = 0;
        while (m.find()) {
            found++;
            assertThat(List.of("SELECT", "INSERT", "UPDATE", "DELETE")).containsAll(List.of(m.group(1).split(", ")));
        }
        assertThat(found).isPositive();
    }

    @Test
    void composePublishesOnThisMachineOnlyAndHoldsNoSecret() throws IOException {
        List<String> lines = read("../docker-compose.yml").lines().map(String::trim).toList();
        List<String> ports = lines.stream().filter(l -> l.matches("- \"?[0-9.:]+\"?")).toList();
        assertThat(ports).hasSize(2).allMatch(l -> l.startsWith("- \"127.0.0.1:"));
        assertThat(lines.stream().filter(l -> l.matches("[A-Z_]*(PASSWORD|SECRET|API_KEY): .*")))
                .isNotEmpty().allMatch(l -> l.matches("[A-Z_]+: \\$\\{[A-Z_]+:(\\?[^}]*|-)}"));
    }

    @Test
    void containerDoesNotRunAsRoot() throws IOException {
        String runtime = read("Dockerfile");
        runtime = runtime.substring(runtime.lastIndexOf("\nFROM "));
        assertThat(runtime).containsPattern("(?m)^USER 10001:10001$");
        assertThat(runtime.indexOf("\nUSER ")).isLessThan(runtime.indexOf("\nENTRYPOINT "));
    }
}
