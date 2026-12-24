package com.amperfume.api.config;

import com.amperfume.api.security.JwtAuthFilter;
import tools.jackson.databind.ObjectMapper;
import jakarta.servlet.DispatcherType;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.HeadersConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.header.writers.DelegatingRequestMatcherHeaderWriter;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter;
import org.springframework.security.web.header.writers.StaticHeadersWriter;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.util.matcher.NegatedRequestMatcher;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;
import java.util.Map;

@Configuration
@EnableMethodSecurity
@RequiredArgsConstructor
@Slf4j
public class SecurityConfig {

    private static final String[] API_DOCS = {"/v3/api-docs", "/v3/api-docs/**", "/v3/api-docs.yaml", "/swagger-ui/**", "/swagger-ui.html"};

    private final JwtAuthFilter jwtAuthFilter;
    private final AppProperties appProperties;
    private final ObjectMapper objectMapper;

    /** The API map is for developers: open it only on purpose, on a local machine. */
    @Value("${app.public-api-docs:false}")
    private boolean publicApiDocs;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            // No cookie or session is used for sign-in, so there is nothing for CSRF to ride on.
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .formLogin(f -> f.disable())
            .httpBasic(b -> b.disable())
            .logout(l -> l.disable())
            .headers(this::securityHeaders)
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((req, res, e) -> writeError(res, 401, "Unauthenticated", "Authentication required"))
                .accessDeniedHandler((req, res, e) -> writeError(res, 403, "Forbidden", "You do not have permission to perform this action")))
            // Every route is listed. A new route is refused until someone decides who may use it.
            .authorizeHttpRequests(auth -> {
                auth.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll();
                auth.requestMatchers(PathPatternRequestMatcher.pathPattern("/h2-console/**")).denyAll();

                if (publicApiDocs) auth.requestMatchers(API_DOCS).permitAll();
                else auth.requestMatchers(API_DOCS).hasRole("ADMIN");

                auth
                    // Public
                    .requestMatchers(HttpMethod.GET, "/api/health", "/actuator/health").permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/auth/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/products", "/api/products/*", "/api/categories").permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/orders").permitAll()
                    // Open to guests, but OrderController asks for the order's owner or its signed token
                    .requestMatchers(HttpMethod.POST, "/api/orders/*/proof").permitAll()

                    // Admin
                    .requestMatchers("/api/admin/**", "/api/files/**").hasRole("ADMIN")
                    .requestMatchers("/api/products/**", "/api/categories/**").hasRole("ADMIN")

                    // Signed-in customers, each on their own data
                    .requestMatchers("/api/users/me", "/api/users/me/**").authenticated()
                    .requestMatchers("/api/cart", "/api/cart/**").authenticated()
                    .requestMatchers("/api/wishlist", "/api/wishlist/**").authenticated()
                    .requestMatchers("/api/notifications", "/api/notifications/**").authenticated()
                    .requestMatchers("/api/orders/my", "/api/orders/my/**").authenticated()

                    .anyRequest().denyAll();
            })
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    /** Added to Spring's defaults: nosniff, no caching, and HSTS over HTTPS. */
    private void securityHeaders(HeadersConfigurer<HttpSecurity> headers) {
        headers
            .frameOptions(f -> f.deny())
            .httpStrictTransportSecurity(h -> h.includeSubDomains(true).maxAgeInSeconds(31536000))
            .referrerPolicy(r -> r.policy(ReferrerPolicyHeaderWriter.ReferrerPolicy.NO_REFERRER))
            .addHeaderWriter(new StaticHeadersWriter("Permissions-Policy", "camera=(), microphone=(), geolocation=()"))
            // JSON never needs to load anything; the Swagger page is the only HTML here
            .addHeaderWriter(new DelegatingRequestMatcherHeaderWriter(
                    new NegatedRequestMatcher(PathPatternRequestMatcher.pathPattern("/swagger-ui/**")),
                    new StaticHeadersWriter("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")));
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration cfg = new CorsConfiguration();
        cfg.setAllowedOrigins(exactOrigins(appProperties.getCors()));
        cfg.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        cfg.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept", "X-Requested-With", "X-Order-Token"));
        // Sign-in travels in the Authorization header, never in a cookie
        cfg.setAllowCredentials(false);
        cfg.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", cfg);
        return source;
    }

    /** Only full origins are accepted. A pattern such as *.vercel.app would admit anyone's site. */
    private static List<String> exactOrigins(AppProperties.Cors cors) {
        if (cors.getAllowedOriginPatterns() != null && cors.getAllowedOriginPatterns().stream().anyMatch(p -> !p.isBlank())) {
            log.warn("app.cors.allowed-origin-patterns is ignored: list exact origins in app.cors.allowed-origins");
        }
        List<String> origins = cors.getAllowedOrigins() == null ? List.of()
                : cors.getAllowedOrigins().stream().map(String::trim).filter(o -> !o.isEmpty()).toList();
        if (origins.stream().anyMatch(o -> o.contains("*") || o.equalsIgnoreCase("null"))) {
            throw new IllegalStateException("app.cors.allowed-origins must list exact origins, without wildcards");
        }
        return origins;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration cfg) throws Exception {
        return cfg.getAuthenticationManager();
    }

    private void writeError(jakarta.servlet.http.HttpServletResponse res, int status, String error, String detail) throws java.io.IOException {
        res.setStatus(status);
        res.setContentType(MediaType.APPLICATION_JSON_VALUE);
        Map<String, Object> body = Map.of(
                "status", status,
                "error", error,
                "message", detail == null ? "" : detail,
                "timestamp", java.time.Instant.now().toString()
        );
        objectMapper.writeValue(res.getOutputStream(), body);
    }
}
