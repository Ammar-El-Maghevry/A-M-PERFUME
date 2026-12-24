package com.amperfume.api.ratelimit;

import com.amperfume.api.dto.response.ApiErrorResponse;
import com.amperfume.api.ratelimit.RateLimitProperties.Rule;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.PathContainer;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.ServletRequestPathUtils;
import org.springframework.web.util.pattern.PathPattern;
import org.springframework.web.util.pattern.PathPatternParser;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

/** Limits sensitive requests by caller address, before any body or upload is read. */
public class RateLimitFilter extends OncePerRequestFilter {

    private record Guard(String name, String method, PathPattern path, Rule rule) {}

    private final RateLimitStore store;
    private final ClientAddress clientAddress;
    private final ObjectMapper objectMapper;
    private final List<Guard> guards;

    public RateLimitFilter(RateLimitProperties props, RateLimitStore store, ClientAddress clientAddress, ObjectMapper objectMapper) {
        this.store = store;
        this.clientAddress = clientAddress;
        this.objectMapper = objectMapper;
        this.guards = List.of(
                guard("login", "POST", "/api/auth/login", props.login()),
                guard("register", "POST", "/api/auth/register", props.register()),
                guard("logout", "POST", "/api/auth/logout", props.refresh()),
                guard("refresh", "POST", "/api/auth/refresh", props.refresh()),
                guard("change-password", "PUT", "/api/users/me/password", props.changePassword()),
                guard("order", "POST", "/api/orders", props.order()),
                guard("proof", "POST", "/api/orders/{id}/proof", props.proof()));
    }

    private static Guard guard(String name, String method, String path, Rule rule) {
        return new Guard(name, method, PathPatternParser.defaultInstance.parse(path), rule);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        // The same path parsing the controllers use, so an encoded spelling cannot slip past.
        PathContainer path = ServletRequestPathUtils.parseAndCache(request).pathWithinApplication();
        for (Guard g : guards) {
            if (!g.method().equals(request.getMethod()) || !g.path().matches(path)) continue;
            long wait = store.hit(g.name(), clientAddress.of(request), g.rule());
            if (wait > 0) {
                refuse(response, wait);
                return;
            }
            break;
        }
        chain.doFilter(request, response);
    }

    private void refuse(HttpServletResponse response, long wait) throws IOException {
        response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        response.setHeader(HttpHeaders.RETRY_AFTER, String.valueOf(wait));
        response.setHeader(HttpHeaders.CACHE_CONTROL, "no-store");
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        objectMapper.writeValue(response.getOutputStream(),
                ApiErrorResponse.of(HttpStatus.TOO_MANY_REQUESTS.value(), TooManyRequestsException.MESSAGE, null));
    }
}
