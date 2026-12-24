package com.amperfume.api.ratelimit;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.AbstractMockHttpServletRequestBuilder;

import java.net.URI;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

/** The whole application with small limits. Every test uses its own addresses and accounts. */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:ratelimit;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE",
        "app.jwt.secret=only-for-the-ratelimit-tests-not-a-real-key-0123456789",
        "app.cors.allowed-origins=http://localhost:3000",
        "app.rate-limit.login=4/PT15M",
        "app.rate-limit.login-account-and-address=2/PT15M",
        "app.rate-limit.login-account=3/PT15M",
        "app.rate-limit.register=2/PT15M",
        "app.rate-limit.refresh=2/PT15M",
        "app.rate-limit.order=3/PT15M",
        "app.rate-limit.order-phone=2/PT15M",
        "app.rate-limit.proof=2/PT15M"
})
@ActiveProfiles("dev")
@AutoConfigureMockMvc
class RateLimitWebTest {

    @Autowired
    private MockMvc mvc;

    @Test
    void signInIsLimitedByAddressWhateverTheForwardedHeaderOrPathSpelling() throws Exception {
        for (int i = 0; i < 4; i++) {
            assertThat(login("203.0.113.1", "a" + i + "@example.test").getStatus()).isEqualTo(401);
        }
        MockHttpServletResponse refused = send(json("/api/auth/login", loginBody("a9@example.test"))
                .header("X-Forwarded-For", "198.51.100.1").header("Origin", "http://localhost:3000"), "203.0.113.1");
        assertRefused(refused);
        assertThat(refused.getHeader("Access-Control-Allow-Origin")).isEqualTo("http://localhost:3000");
        assertRefused(send(post(URI.create("/api/auth/%6Cogin")).contentType(MediaType.APPLICATION_JSON)
                .content(loginBody("a9@example.test")), "203.0.113.1"));
        assertThat(login("203.0.113.2", "a9@example.test").getStatus()).isEqualTo(401);
    }

    @Test
    void signInIsLimitedByAccountAcrossSpellingsAndAddresses() throws Exception {
        assertThat(login("203.0.113.11", "owner@example.test").getStatus()).isEqualTo(401);
        assertThat(login("203.0.113.11", "OWNER@example.test").getStatus()).isEqualTo(401);
        assertRefused(login("203.0.113.11", "Owner@Example.test"));
        assertThat(login("203.0.113.12", "owner@example.test").getStatus()).isEqualTo(401);
        assertRefused(login("203.0.113.13", "owner@example.test"));
    }

    @Test
    void registrationRefreshAndProofAreLimited() throws Exception {
        for (int i = 0; i < 2; i++) {
            assertThat(send(json("/api/auth/register", "{}"), "203.0.113.21").getStatus()).isNotEqualTo(429);
            assertThat(send(json("/api/auth/refresh", "{}"), "203.0.113.21").getStatus()).isNotEqualTo(429);
            assertThat(proof(i).getStatus()).isNotEqualTo(429);
        }
        assertRefused(send(json("/api/auth/register", "{}"), "203.0.113.21"));
        assertRefused(send(json("/api/auth/refresh", "{}"), "203.0.113.21"));
        assertRefused(proof(9));
    }

    @Test
    void guestOrdersAreLimitedByPhoneAndByAddress() throws Exception {
        assertThat(order("203.0.113.31", "20000001").getStatus()).isNotEqualTo(429);
        assertThat(order("203.0.113.32", "+222 20 00 00 01").getStatus()).isNotEqualTo(429);
        assertRefused(order("203.0.113.33", "20-00-00-01"));

        for (int i = 0; i < 3; i++) {
            assertThat(order("203.0.113.34", "3000000" + i).getStatus()).isNotEqualTo(429);
        }
        assertRefused(order("203.0.113.34", "30000009"));
    }

    private static void assertRefused(MockHttpServletResponse res) throws Exception {
        assertThat(res.getStatus()).isEqualTo(429);
        assertThat(Long.parseLong(res.getHeader("Retry-After"))).isBetween(1L, 900L);
        assertThat(res.getContentAsString()).contains("Too many requests");
    }

    private MockHttpServletResponse login(String address, String email) throws Exception {
        return send(json("/api/auth/login", loginBody(email)), address);
    }

    private MockHttpServletResponse order(String address, String phone) throws Exception {
        return send(json("/api/orders", "{\"guestName\":\"Test\",\"guestPhone\":\"" + phone + "\"}"), address);
    }

    private MockHttpServletResponse proof(int orderId) throws Exception {
        return send(multipart("/api/orders/99999" + orderId + "/proof")
                .file(new MockMultipartFile("file", "x.png", "image/png", new byte[]{1})), "203.0.113.21");
    }

    private static String loginBody(String email) {
        return "{\"email\":\"" + email + "\",\"password\":\"wrong-on-purpose\"}";
    }

    private static AbstractMockHttpServletRequestBuilder<?> json(String path, String body) {
        return post(path).contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private MockHttpServletResponse send(AbstractMockHttpServletRequestBuilder<?> builder, String address) throws Exception {
        return mvc.perform(builder.with(r -> { r.setRemoteAddr(address); return r; })).andReturn().getResponse();
    }
}
