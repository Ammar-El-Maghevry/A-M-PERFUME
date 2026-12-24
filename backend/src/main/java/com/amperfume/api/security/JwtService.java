package com.amperfume.api.security;

import com.amperfume.api.config.AppProperties;
import com.amperfume.api.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Issues and checks sign-in tokens.
 *
 * <p>Every token carries a mark made from the stored password hash, so changing the password ends all
 * earlier sessions. All tokens that descend from one sign-in share a family, and each refresh token works
 * once: using it again means it was copied, and the whole family is refused.
 *
 * <p>Used tokens and refused families are remembered in this process only. A restart forgets them, and
 * several instances do not share them: move them to a database table before running more than one.
 */
@Service
public class JwtService {

    private static final String ISSUER = "am-perfume-api";
    private static final String CLAIM_TYPE = "typ";
    private static final String CLAIM_FAMILY = "fam";
    private static final String CLAIM_PASSWORD_MARK = "pwm";
    private static final String ACCESS = "access";
    private static final String REFRESH = "refresh";
    private static final Duration CLEAN_EVERY = Duration.ofMinutes(1);

    private final SecretKey signingKey;
    private final Duration accessTtl;
    private final Duration refreshTtl;

    /** Token id or family, with the time after which no token could still use it. Guarded by this. */
    private final Map<String, Instant> usedTokens = new HashMap<>();
    private final Map<String, Instant> refusedFamilies = new HashMap<>();
    private Instant nextClean = Instant.EPOCH;

    public JwtService(AppProperties props) {
        String secret = props.getJwt().getSecret();
        if (secret == null || secret.length() < 32) {
            throw new IllegalStateException("JWT secret must be at least 32 characters");
        }
        byte[] keyBytes = looksLikeBase64(secret)
                ? Decoders.BASE64.decode(secret)
                : secret.getBytes(StandardCharsets.UTF_8);
        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
        this.accessTtl = Duration.ofMinutes(props.getJwt().getAccessTokenTtlMinutes());
        this.refreshTtl = Duration.ofDays(props.getJwt().getRefreshTokenTtlDays());
    }

    private static boolean looksLikeBase64(String s) {
        return s.matches("^[A-Za-z0-9+/]+={0,2}$") && s.length() % 4 == 0 && s.length() >= 44;
    }

    /** The family of a new sign-in. */
    public String newFamily() {
        return UUID.randomUUID().toString();
    }

    public String generateAccessToken(User user, String family) {
        return generate(user, family, ACCESS, accessTtl);
    }

    public String generateRefreshToken(User user, String family) {
        return generate(user, family, REFRESH, refreshTtl);
    }

    private String generate(User user, String family, String type, Duration ttl) {
        Instant now = Instant.now();
        return Jwts.builder()
                .issuer(ISSUER)
                .id(UUID.randomUUID().toString())
                .subject(String.valueOf(user.getId()))
                .claim(CLAIM_TYPE, type)
                .claim(CLAIM_FAMILY, family)
                .claim(CLAIM_PASSWORD_MARK, passwordMark(user))
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(ttl)))
                .signWith(signingKey)
                .compact();
    }

    public Claims parse(String token) {
        try {
            Claims claims = Jwts.parser().zip().clear().and().enc().clear().and().verifyWith(signingKey).requireIssuer(ISSUER).build()
                    .parseSignedClaims(token).getPayload();
            if (claims.getExpiration() == null || claims.getId() == null || family(claims) == null) {
                throw new JwtException("Incomplete token");
            }
            return claims;
        } catch (JwtException | IllegalArgumentException ex) {
            throw new JwtException("Invalid or expired token", ex);
        }
    }

    public boolean isAccessToken(Claims claims) {
        return ACCESS.equals(claims.get(CLAIM_TYPE, String.class));
    }

    public boolean isRefreshToken(Claims claims) {
        return REFRESH.equals(claims.get(CLAIM_TYPE, String.class));
    }

    public Long subjectId(Claims claims) {
        return Long.valueOf(claims.getSubject());
    }

    public String family(Claims claims) {
        return claims.get(CLAIM_FAMILY, String.class);
    }

    /** False once the user's password has changed since the token was issued. */
    public boolean matchesPassword(Claims claims, User user) {
        String mark = claims.get(CLAIM_PASSWORD_MARK, String.class);
        return mark != null && MessageDigest.isEqual(
                mark.getBytes(StandardCharsets.UTF_8), passwordMark(user).getBytes(StandardCharsets.UTF_8));
    }

    public synchronized boolean isRefused(Claims claims) {
        return refusedFamilies.containsKey(family(claims));
    }

    /** Uses up a refresh token. False if it was used before, which also ends its family. */
    public synchronized boolean useOnce(Claims claims) {
        clean();
        if (isRefused(claims)) return false;
        if (usedTokens.putIfAbsent(claims.getId(), claims.getExpiration().toInstant()) == null) return true;
        refuseFamily(claims);
        return false;
    }

    /** Ends every token that comes from the same sign-in. */
    public synchronized void refuseFamily(Claims claims) {
        clean();
        refusedFamilies.put(family(claims), Instant.now().plus(refreshTtl));
    }

    private void clean() {
        Instant now = Instant.now();
        if (now.isBefore(nextClean)) return;
        nextClean = now.plus(CLEAN_EVERY);
        usedTokens.values().removeIf(end -> end.isBefore(now));
        refusedFamilies.values().removeIf(end -> end.isBefore(now));
    }

    /** Keyed, so the token says nothing useful about the stored hash. */
    private String passwordMark(User user) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(signingKey);
            byte[] sum = mac.doFinal(("password-mark-v1:" + user.getPasswordHash()).getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(sum);
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("HMAC-SHA256 is unavailable", ex);
        }
    }

    public Map<String, Object> meta() {
        return Map.of(
                "accessTokenExpiresIn", accessTtl.toSeconds(),
                "refreshTokenExpiresIn", refreshTtl.toSeconds()
        );
    }
}
