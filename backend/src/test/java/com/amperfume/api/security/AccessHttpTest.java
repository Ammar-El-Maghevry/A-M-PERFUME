package com.amperfume.api.security;

import com.amperfume.api.entity.User;
import com.amperfume.api.enums.Role;
import com.amperfume.api.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;

import java.io.InputStream;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

/** The access rules through a real web server, where the address arrives exactly as the caller wrote it. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "spring.datasource.url=jdbc:h2:mem:access-http;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE",
        "app.jwt.secret=invented-value-for-access-tests-only-0123456789",
        "app.rate-limit.enabled=false",
})
class AccessHttpTest {

    @Value("${local.server.port}") int port;
    @Autowired UserRepository users;
    @Autowired JwtService jwt;

    private String customer, admin;

    @BeforeEach
    void people() {
        customer = token(Role.USER);
        admin = token(Role.ADMIN);
    }

    @Test
    void noSpellingOfAnAdminAddressOpensIt() throws Exception {
        assertThat(status("GET", "/api/admin/customers", admin)).isEqualTo(200);
        for (String path : List.of("/api/admin/customers", "/api/admin/customers/", "//api/admin/customers", "/api//admin/customers",
                "/api/./admin/customers", "/api/health/../admin/customers", "/api/%61dmin/customers", "/api/admin%2Fcustomers",
                "/api/admin;x=1/customers", "/api/admin/customers;x=1", "/API/ADMIN/customers", "/api/admin/customers.json",
                "/api/products/../admin/customers", "/api/products/%2e%2e/admin/customers")) {
            for (String who : new String[]{null, customer}) {
                assertThat(status("GET", path, who)).as(path).isIn(400, 401, 403);
                assertThat(status("HEAD", path, who)).as(path).isIn(400, 401, 403);
            }
        }
    }

    @Test
    void theShopStaysOpenToGuests() throws Exception {
        for (String path : List.of("/api/health", "/api/products", "/api/categories", "/actuator/health")) {
            assertThat(status("GET", path, null)).as(path).isEqualTo(200);
        }
    }

    private String token(Role role) {
        User u = users.save(User.builder().fullName("Test").email(UUID.randomUUID() + "@example.test")
                .passwordHash("unused").role(role).build());
        return jwt.generateAccessToken(u, jwt.newFamily());
    }

    /** Written by hand, because HTTP clients tidy an address before sending it. */
    private int status(String method, String path, String token) throws Exception {
        try (Socket s = new Socket("127.0.0.1", port)) {
            s.setSoTimeout(10_000);
            String head = method + " " + path + " HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n"
                    + (token == null ? "" : "Authorization: Bearer " + token + "\r\n") + "\r\n";
            s.getOutputStream().write(head.getBytes(StandardCharsets.US_ASCII));
            InputStream in = s.getInputStream();
            String line = new String(in.readNBytes(12), StandardCharsets.US_ASCII);
            return Integer.parseInt(line.substring(9));
        }
    }
}
