package com.amperfume.api.config;

import com.amperfume.api.enums.Role;
import com.amperfume.api.repository.OrderRepository;
import com.amperfume.api.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.sql.SQLException;
import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Runs the API on a throwaway local PostgreSQL prepared with backend/db/*.sql, as amperfume_app.
 * Skipped unless DB_TEST_URL and DB_TEST_PASSWORD are set. Starting at all proves that the
 * reviewed schema matches the entities. Each test is rolled back.
 */
@EnabledIfEnvironmentVariable(named = "DB_TEST_URL", matches = "jdbc:postgresql:.+")
@SpringBootTest(properties = {
        "spring.datasource.url=${DB_TEST_URL}",
        "spring.datasource.username=amperfume_app",
        "spring.datasource.password=${DB_TEST_PASSWORD}",
        "spring.jpa.hibernate.ddl-auto=validate",
        "app.admin.email=first@shop.test",
        "app.admin.password=seven Blue kettles 42"
})
@ActiveProfiles("dev")
@Transactional
class DbPostgresTest {

    @Autowired JdbcTemplate jdbc;
    @Autowired UserRepository users;
    @Autowired OrderRepository orders;

    @Test
    void startsOnTheReviewedSchemaAndCreatesTheFirstAdministrator() {
        assertThat(users.countByRole(Role.ADMIN)).isEqualTo(1);
        assertThat(users.findByEmailIgnoreCase("FIRST@shop.test")).isPresent();
        orders.monthlyRevenueSince(Instant.EPOCH);
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "CREATE TABLE extra (id int)",
            "CREATE TEMP TABLE extra (id int)",
            "ALTER TABLE users ADD COLUMN extra int",
            "DROP TABLE cart_items",
            "TRUNCATE cart_items",
            "DELETE FROM users",
            "DELETE FROM orders",
            "UPDATE order_items SET unit_price = 1",
            "UPDATE order_status_history SET note = 'x'",
            "DELETE FROM order_status_history",
            "UPDATE audit_log SET action = 'x'",
            "DELETE FROM audit_log",
            "SET ROLE amperfume_owner",
            "CREATE ROLE extra"
    })
    void applicationRoleCannotDoMoreThanItsWork(String sql) {
        assertThatThrownBy(() -> jdbc.execute(sql))
                .rootCause()
                .isInstanceOfSatisfying(SQLException.class, e ->
                        assertThat(e.getSQLState()).as("insufficient_privilege").isEqualTo("42501"));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "UPDATE products SET price = -1",
            "UPDATE products SET stock = -1",
            "INSERT INTO cart_items (user_id, product_id, quantity) SELECT u.id, p.id, 0 FROM users u, products p LIMIT 1",
            "UPDATE users SET role = 'OWNER'",
            "UPDATE users SET password_hash = 'plain text'",
            "INSERT INTO users (full_name, email, password_hash) SELECT full_name, 'First@Shop.TEST', password_hash FROM users LIMIT 1",
            "INSERT INTO site_settings (setting_key) SELECT setting_key FROM site_settings LIMIT 1"
    })
    void databaseRefusesInvalidRows(String sql) {
        assertThatThrownBy(() -> jdbc.update(sql)).hasStackTraceContaining("violates");
    }
}
