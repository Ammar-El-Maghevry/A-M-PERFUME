package com.amperfume.api.security;

import com.amperfume.api.dto.request.LoginRequest;
import com.amperfume.api.entity.User;
import com.amperfume.api.enums.Role;
import com.amperfume.api.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Jwts;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

/** Sign-in, token rotation and revocation through the real filter chain, on an in-memory database. */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:auth-session;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE",
        "app.rate-limit.enabled=false",
})
@AutoConfigureMockMvc
class AuthSessionTest {

    private static final String PASSWORD = "invented phrase one";
    private static final String NEW_PASSWORD = "invented phrase two";

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired UserRepository users;
    @Autowired PasswordEncoder encoder;
    @Autowired JwtService jwt;

    private User user;

    @BeforeEach
    void newUser() {
        user = users.save(User.builder().fullName("Test").email(UUID.randomUUID() + "@example.test")
                .passwordHash(encoder.encode(PASSWORD)).role(Role.USER).build());
    }

    @Test
    void onlyAnAccessTokenOpensTheApi() throws Exception {
        JsonNode s = signIn();
        assertThat(me(s.get("accessToken").asText())).isEqualTo(200);
        assertThat(me(s.get("refreshToken").asText())).isEqualTo(401);
        assertThat(refresh(s.get("accessToken").asText()).getStatus()).isEqualTo(401);
    }

    @Test
    void unsignedExpiredAndForeignTokensAreRefused() throws Exception {
        String subject = String.valueOf(user.getId());
        String unsigned = Jwts.builder().issuer("am-perfume-api").id("x").subject(subject)
                .claim("typ", "access").claim("fam", "f").expiration(new Date(System.currentTimeMillis() + 60_000)).compact();
        String foreign = Jwts.builder().issuer("am-perfume-api").id("x").subject(subject)
                .claim("typ", "access").claim("fam", "f").expiration(new Date(System.currentTimeMillis() + 60_000))
                .signWith(Jwts.SIG.HS256.key().build()).compact();
        for (String bad : List.of(unsigned, foreign, "x", "a.b.c")) {
            assertThat(me(bad)).isEqualTo(401);
            assertThat(refresh(bad).getStatus()).isEqualTo(401);
        }
    }

    @Test
    void aRefreshTokenWorksOnceAndReuseEndsTheSession() throws Exception {
        JsonNode first = signIn();
        JsonNode second = body(refresh(first.get("refreshToken").asText()));
        assertThat(me(second.get("accessToken").asText())).isEqualTo(200);

        assertThat(refresh(first.get("refreshToken").asText()).getStatus()).isEqualTo(401);
        assertThat(refresh(second.get("refreshToken").asText()).getStatus()).isEqualTo(401);
        assertThat(me(second.get("accessToken").asText())).isEqualTo(401);
    }

    @Test
    void signingOutEndsThisSessionOnly() throws Exception {
        JsonNode phone = signIn();
        JsonNode laptop = signIn();
        assertThat(send("/api/auth/logout", Map.of("refreshToken", phone.get("refreshToken").asText())).getStatus()).isEqualTo(204);
        assertThat(me(phone.get("accessToken").asText())).isEqualTo(401);
        assertThat(refresh(phone.get("refreshToken").asText()).getStatus()).isEqualTo(401);
        assertThat(me(laptop.get("accessToken").asText())).isEqualTo(200);
        assertThat(send("/api/auth/logout", Map.of("refreshToken", "x")).getStatus()).isEqualTo(204);
    }

    @Test
    void changingThePasswordEndsEverySession() throws Exception {
        JsonNode a = signIn();
        JsonNode b = signIn();
        assertThat(changePassword(a, PASSWORD, NEW_PASSWORD)).isEqualTo(204);
        for (JsonNode s : List.of(a, b)) {
            assertThat(me(s.get("accessToken").asText())).isEqualTo(401);
            assertThat(refresh(s.get("refreshToken").asText()).getStatus()).isEqualTo(401);
        }
        assertThat(login(user.getEmail(), PASSWORD).getStatus()).isEqualTo(401);
        assertThat(login(user.getEmail(), NEW_PASSWORD).getStatus()).isEqualTo(200);
    }

    @Test
    void aPasswordChangeNeedsTheCurrentOneAndAGoodNewOne() throws Exception {
        JsonNode s = signIn();
        assertThat(changePassword(s, "not the password", NEW_PASSWORD)).isEqualTo(400);
        assertThat(changePassword(s, PASSWORD, PASSWORD)).isEqualTo(400);
        assertThat(changePassword(s, PASSWORD, "short")).isEqualTo(400);
        assertThat(changePassword(s, PASSWORD, "1234567890")).isEqualTo(400);
        assertThat(me(s.get("accessToken").asText())).isEqualTo(200);
    }

    @Test
    void aDisabledAccountLosesAccessAtOnce() throws Exception {
        JsonNode s = signIn();
        user.setActive(false);
        users.save(user);
        assertThat(me(s.get("accessToken").asText())).isEqualTo(401);
        assertThat(refresh(s.get("refreshToken").asText()).getStatus()).isEqualTo(401);
    }

    @Test
    void unknownWrongAndDisabledSignInsLookTheSame() throws Exception {
        JsonNode wrong = body(login(user.getEmail(), "not the password"));
        JsonNode unknown = body(login("nobody@example.test", PASSWORD));
        user.setActive(false);
        users.save(user);
        JsonNode disabled = body(login(user.getEmail(), PASSWORD));
        for (JsonNode n : List.of(wrong, unknown, disabled)) {
            assertThat(n.get("status").asInt()).isEqualTo(401);
            assertThat(n.get("message")).isEqualTo(wrong.get("message"));
        }
    }

    @Test
    void registrationRefusesWeakPasswordsAndNeverGrantsARole() throws Exception {
        String name = "u" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        String email = name + "@example.test";
        for (String weak : List.of("short", "aaaaaaaaaaaa", "1234567890", name + "99", "\u0645\u062d\u0645\u062f\u0627".repeat(8))) {
            assertThat(send("/api/auth/register", Map.of("fullName", "T", "email", email, "password", weak)).getStatus())
                    .as("password of %d characters", weak.length()).isEqualTo(400);
        }
        MockHttpServletResponse ok = send("/api/auth/register",
                Map.of("fullName", "T", "email", email, "password", PASSWORD, "role", "ADMIN"));
        if (ok.getStatus() == 201) {
            assertThat(users.findByEmailIgnoreCase(email).orElseThrow().getRole()).isEqualTo(Role.USER);
        } else {
            assertThat(ok.getStatus()).isEqualTo(400);
        }
    }

    @Test
    void passwordsAndPersonalDataStayOutOfLogsAndTokens() throws Exception {
        assertThat(new LoginRequest("a@example.test", PASSWORD).toString()).doesNotContain(PASSWORD);
        assertThat(jwt.parse(signIn().get("accessToken").asText()).toString())
                .doesNotContain(user.getEmail(), user.getPasswordHash());
    }

    private JsonNode signIn() throws Exception {
        MockHttpServletResponse res = login(user.getEmail(), PASSWORD);
        assertThat(res.getStatus()).isEqualTo(200);
        return body(res);
    }

    private MockHttpServletResponse login(String email, String password) throws Exception {
        return send("/api/auth/login", Map.of("email", email, "password", password));
    }

    private MockHttpServletResponse refresh(String token) throws Exception {
        return send("/api/auth/refresh", Map.of("refreshToken", token));
    }

    private int me(String token) throws Exception {
        return mvc.perform(get("/api/users/me").header("Authorization", "Bearer " + token)).andReturn().getResponse().getStatus();
    }

    private int changePassword(JsonNode session, String current, String next) throws Exception {
        return mvc.perform(put("/api/users/me/password").header("Authorization", "Bearer " + session.get("accessToken").asText())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("currentPassword", current, "newPassword", next))))
                .andReturn().getResponse().getStatus();
    }

    private MockHttpServletResponse send(String path, Map<String, String> body) throws Exception {
        return mvc.perform(post(path).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(body)))
                .andReturn().getResponse();
    }

    private JsonNode body(MockHttpServletResponse res) throws Exception {
        return json.readTree(res.getContentAsString());
    }
}
