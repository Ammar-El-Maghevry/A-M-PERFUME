package com.amperfume.api.ratelimit;

import com.amperfume.api.dto.request.CreateOrderRequest;
import com.amperfume.api.dto.request.LoginRequest;
import com.amperfume.api.dto.response.ApiErrorResponse;
import com.amperfume.api.ratelimit.RateLimitProperties.Rule;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.core.MethodParameter;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpInputMessage;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.RequestBodyAdviceAdapter;

import java.lang.reflect.Type;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Set;

/**
 * Limits by what the request is about: the account being signed in to, or the phone an order is for.
 * It works on the body the controller will receive, so the two can never read it differently.
 */
@RestControllerAdvice
@Order(Ordered.HIGHEST_PRECEDENCE)
@RequiredArgsConstructor
public class AccountRateLimitAdvice extends RequestBodyAdviceAdapter {

    private final RateLimitProperties props;
    private final RateLimitStore store;
    private final ClientAddress clientAddress;
    private final HttpServletRequest currentRequest;

    @Override
    public boolean supports(MethodParameter parameter, Type targetType, Class<? extends HttpMessageConverter<?>> converterType) {
        return props.enabled() && (targetType == LoginRequest.class || targetType == CreateOrderRequest.class);
    }

    @Override
    public Object afterBodyRead(Object body, HttpInputMessage input, MethodParameter parameter, Type targetType,
                                Class<? extends HttpMessageConverter<?>> converterType) {
        if (body instanceof LoginRequest login && login.email() != null) {
            String account = hash(foldCase(login.email()));
            // The narrow limit comes first: one address runs out before it can use up the account's
            // wide limit, which would keep the real owner out.
            check("login-account-address", account + "|" + clientAddress.of(currentRequest), props.loginAccountAndAddress());
            check("login-account", account, props.loginAccount());
        } else if (body instanceof CreateOrderRequest order) {
            Set<String> phones = new LinkedHashSet<>();
            if (order.guestPhone() != null) phones.add(localNumber(order.guestPhone()));
            if (order.newAddress() != null && order.newAddress().phone() != null) phones.add(localNumber(order.newAddress().phone()));
            for (String phone : phones) check("order-phone", hash(phone), props.orderPhone());
        }
        return body;
    }

    @ExceptionHandler(TooManyRequestsException.class)
    public ResponseEntity<ApiErrorResponse> refuse(TooManyRequestsException ex) {
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                .header(HttpHeaders.RETRY_AFTER, String.valueOf(ex.getRetryAfterSeconds()))
                .cacheControl(CacheControl.noStore())
                .body(ApiErrorResponse.of(HttpStatus.TOO_MANY_REQUESTS.value(), ex.getMessage(), null));
    }

    private void check(String name, String key, Rule rule) {
        long wait = store.hit(name, key, rule);
        if (wait > 0) throw new TooManyRequestsException(wait);
    }

    /** The database compares e-mails in upper case, where a few foreign letters become plain ones. */
    static String foldCase(String email) {
        return email.trim().toUpperCase(Locale.ROOT).toLowerCase(Locale.ROOT);
    }

    /** The last eight digits, which are the whole number in Mauritania, in any script and spacing. */
    static String localNumber(String phone) {
        StringBuilder digits = new StringBuilder();
        phone.chars().map(c -> Character.digit(c, 10)).filter(d -> d >= 0).forEach(digits::append);
        return digits.substring(Math.max(0, digits.length() - 8));
    }

    /** Keeps keys short and keeps e-mails and phones out of memory dumps. */
    private static String hash(String text) {
        try {
            byte[] sum = MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(sum, 0, 16);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
