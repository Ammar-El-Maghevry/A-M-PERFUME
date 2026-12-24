package com.amperfume.api.ratelimit;

import tools.jackson.databind.ObjectMapper;
import org.springframework.boot.security.autoconfigure.web.servlet.SecurityFilterProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

@Configuration
@EnableConfigurationProperties(RateLimitProperties.class)
public class RateLimitConfig {

    @Bean
    public RateLimitStore rateLimitStore(RateLimitProperties props) {
        return new RateLimitStore(Clock.systemUTC(), props.maxEntries());
    }

    @Bean
    public ClientAddress clientAddress(RateLimitProperties props) {
        return new ClientAddress(props.trustedProxies());
    }

    /** Runs right after Spring Security, so a refusal still carries the CORS headers the shop needs to read it. */
    @Bean
    public FilterRegistrationBean<RateLimitFilter> rateLimitFilter(
            RateLimitProperties props, RateLimitStore store, ClientAddress clientAddress, ObjectMapper objectMapper) {
        var registration = new FilterRegistrationBean<>(new RateLimitFilter(props, store, clientAddress, objectMapper));
        registration.setOrder(SecurityFilterProperties.DEFAULT_FILTER_ORDER + 1);
        registration.setEnabled(props.enabled());
        return registration;
    }
}
