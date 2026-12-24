package com.amperfume.api.security;

import com.amperfume.api.config.AppProperties;
import com.amperfume.api.entity.User;
import io.jsonwebtoken.JwtBuilder;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * GHSA-j78m-9g88-c867: every JJWT release up to 0.13.0 unpacks compressed tokens without a size limit.
 * This API issues neither compressed nor encrypted tokens, so it must refuse both.
 */
class DependencyJwtTest {

    private static final String SECRET = UUID.randomUUID() + "-" + UUID.randomUUID();
    private static final SecretKey KEY = Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));

    private final JwtService jwt = new JwtService(props());

    @Test
    void ordinaryTokensStillWork() {
        User user = User.builder().id(7L).passwordHash("invented").build();
        assertThat(jwt.subjectId(jwt.parse(jwt.generateAccessToken(user, jwt.newFamily())))).isEqualTo(7L);
        assertThat(jwt.parse(token().signWith(KEY).compact()).getSubject()).isEqualTo("7");
    }

    @Test
    void compressedTokensAreRefusedEvenWithAValidSignature() {
        assertRefused(token().compressWith(Jwts.ZIP.DEF).signWith(KEY).compact(), "decompression");
        assertRefused(token().compressWith(Jwts.ZIP.GZIP).signWith(KEY).compact(), "decompression");
    }

    @Test
    void encryptedTokensAreRefused() {
        SecretKey other = Jwts.ENC.A256GCM.key().build();
        assertRefused(token().compressWith(Jwts.ZIP.DEF).encryptWith(other, Jwts.ENC.A256GCM).compact(), "decryption");
    }

    /** The cause shows that the token was refused for its form, before anything was unpacked. */
    private void assertRefused(String token, String reason) {
        assertThatThrownBy(() -> jwt.parse(token)).isInstanceOf(JwtException.class)
                .cause().hasMessageContaining(reason + " is disabled");
    }

    private static JwtBuilder token() {
        return Jwts.builder().issuer("am-perfume-api").id("1").subject("7").claim("fam", "f")
                .expiration(Date.from(Instant.now().plusSeconds(60)));
    }

    private static AppProperties props() {
        AppProperties props = new AppProperties();
        props.getJwt().setSecret(SECRET);
        props.getJwt().setAccessTokenTtlMinutes(15);
        props.getJwt().setRefreshTokenTtlDays(7);
        return props;
    }
}
