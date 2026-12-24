package com.amperfume.api.security;

import com.amperfume.api.config.AppProperties;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;

/**
 * Signed, expiring proof that the caller is the guest who placed a given order.
 * Order ids are sequential, so an id alone must never grant access to an order.
 */
@Service
public class OrderAccessTokenService {

    static final Duration TTL = Duration.ofDays(3);

    private final byte[] key;

    public OrderAccessTokenService(AppProperties props) {
        // A separate key per purpose: these tokens can never be used as, or forged from, a JWT.
        this.key = hmac(props.getJwt().getSecret().getBytes(StandardCharsets.UTF_8), "guest-order-access-v1");
    }

    public String issue(Long orderId) {
        return issue(orderId, Instant.now().plus(TTL));
    }

    String issue(Long orderId, Instant expiresAt) {
        long exp = expiresAt.getEpochSecond();
        return exp + "." + sign(orderId, exp);
    }

    public boolean isValid(Long orderId, String token) {
        if (orderId == null || token == null || token.length() > 128) return false;
        int dot = token.indexOf('.');
        if (dot < 1) return false;
        long exp;
        try {
            exp = Long.parseLong(token.substring(0, dot));
        } catch (NumberFormatException ex) {
            return false;
        }
        boolean signatureOk = MessageDigest.isEqual(
                sign(orderId, exp).getBytes(StandardCharsets.UTF_8),
                token.substring(dot + 1).getBytes(StandardCharsets.UTF_8));
        return signatureOk && Instant.now().getEpochSecond() < exp;
    }

    private String sign(Long orderId, long exp) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(hmac(key, orderId + ":" + exp));
    }

    private static byte[] hmac(byte[] key, String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key, "HmacSHA256"));
            return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("HMAC-SHA256 is unavailable", ex);
        }
    }
}
