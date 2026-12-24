package com.amperfume.api.ratelimit;

import com.amperfume.api.ratelimit.RateLimitProperties.Rule;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.boot.context.properties.source.MapConfigurationPropertySource;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.filter.ForwardedHeaderFilter;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;

@ExtendWith(OutputCaptureExtension.class)
class RateLimitStoreTest {

    private Instant now = Instant.parse("2030-01-01T00:00:00Z");
    private final Clock clock = new Clock() {
        @Override public ZoneOffset getZone() { return ZoneOffset.UTC; }
        @Override public Clock withZone(java.time.ZoneId zone) { return this; }
        @Override public Instant instant() { return now; }
    };
    private final Rule two = new Rule(2, Duration.ofMinutes(1));

    @Test
    void refusesPastTheLimitAndAllowsAgainAfterTheWindow() {
        RateLimitStore store = new RateLimitStore(clock, 10);
        assertThat(store.hit("a", "x", two)).isZero();
        assertThat(store.hit("a", "x", two)).isZero();
        now = now.plusSeconds(20);
        assertThat(store.hit("a", "x", two)).isEqualTo(40);
        assertThat(store.hit("a", "y", two)).isZero();
        assertThat(store.hit("b", "x", two)).isZero();
        now = now.plusSeconds(40);
        assertThat(store.hit("a", "x", two)).isZero();
    }

    @Test
    void memoryStaysBoundedAndOneRuleCannotEvictAnother() {
        RateLimitStore store = new RateLimitStore(clock, 100);
        store.hit("account", "owner", new Rule(1, Duration.ofMinutes(1)));
        for (int i = 0; i < 1000; i++) store.hit("address", "k" + i, two);
        assertThat(store.size("address")).isEqualTo(100);
        assertThat(store.hit("account", "owner", new Rule(1, Duration.ofMinutes(1)))).isPositive();
        now = now.plusSeconds(60);
        store.hit("address", "later", two);
        assertThat(store.size("address")).isEqualTo(1);
    }

    @Test
    void forwardedAddressIsIgnoredUnlessItComesFromAConfiguredProxy() {
        assertThat(new ClientAddress(List.of()).of(request("203.0.113.1", "198.51.100.7"))).isEqualTo("203.0.113.1");
        ClientAddress proxied = new ClientAddress(List.of("10.0.0.0/8"));
        assertThat(proxied.of(request("203.0.113.1", "198.51.100.7"))).isEqualTo("203.0.113.1");
        assertThat(proxied.of(request("10.0.0.2", "198.51.100.7"))).isEqualTo("198.51.100.7");
        // What the visitor wrote stays on the left; the proxy appended the real address on the right.
        assertThat(proxied.of(request("10.0.0.2", "1.1.1.1, 198.51.100.7, 10.0.0.3"))).isEqualTo("198.51.100.7");
        assertThat(proxied.of(request("10.0.0.2", "localhost"))).isEqualTo("10.0.0.2");
    }

    @Test
    void addressRewrittenBySpringsForwardedFilterIsNotBelieved() throws Exception {
        AtomicReference<String> seen = new AtomicReference<>();
        new ForwardedHeaderFilter().doFilter(request("203.0.113.1", "198.51.100.7"),
                new org.springframework.mock.web.MockHttpServletResponse(),
                (req, res) -> seen.set(new ClientAddress(List.of()).of((jakarta.servlet.http.HttpServletRequest) req)));
        assertThat(seen.get()).isEqualTo("203.0.113.1");
    }

    @Test
    void aProxyNobodyConfiguredIsReportedOnce(CapturedOutput output) {
        ClientAddress direct = new ClientAddress(List.of());
        direct.of(request("203.0.113.1", "198.51.100.7"));
        direct.of(request("10.0.0.2", null));
        assertThat(output.getAll()).doesNotContain("proxy_not_trusted");
        for (int i = 0; i < 3; i++) direct.of(request("10.0.0.2", "198.51.100.7"));
        assertThat(output.getAll()).containsOnlyOnce("proxy_not_trusted").doesNotContain("198.51.100.7");
    }

    /** Hundreds of customers can share one address of a mobile operator. */
    @Test
    void defaultLimitsByAddressLeaveRoomForAWholeMobileOperator() {
        RateLimitProperties props = new Binder(new MapConfigurationPropertySource(Map.of()))
                .bindOrCreate("app.rate-limit", RateLimitProperties.class);
        RateLimitStore store = new RateLimitStore(clock, props.maxEntries());
        for (int customer = 0; customer < 500; customer++) assertThat(store.hit("refresh", "shared", props.refresh())).isZero();
        for (int customer = 0; customer < 60; customer++) assertThat(store.hit("register", "shared", props.register())).isZero();
        for (int customer = 0; customer < 30; customer++) assertThat(store.hit("order", "shared", props.order())).isZero();
        now = now.plus(Duration.ofMinutes(10));
        assertThat(store.hit("order", "shared", props.order())).isZero();
        assertThat(props.orderPhone().limit()).isEqualTo(5);
    }

    @Test
    void oneIpv6LineIsOneCaller() {
        ClientAddress a = new ClientAddress(List.of());
        assertThat(a.of(request("2001:db8:0:1::1", null))).isEqualTo(a.of(request("2001:db8:0:1:9:9:9:9", null)));
        assertThat(a.of(request("2001:db8:0:1::1", null))).isNotEqualTo(a.of(request("2001:db8:0:2::1", null)));
    }

    @Test
    void differentSpellingsOfOneAccountOrPhoneAreTheSameKey() {
        assertThat(AccountRateLimitAdvice.foldCase(" Owner@Example.TEST ")).isEqualTo("owner@example.test");
        assertThat(AccountRateLimitAdvice.foldCase("adm\u0131n@example.test")).isEqualTo("admin@example.test");
        assertThat(AccountRateLimitAdvice.localNumber("+222 20 00 00 01")).isEqualTo("20000001");
        assertThat(AccountRateLimitAdvice.localNumber("\u0662\u0660\u0660\u0660\u0660\u0660\u0660\u0661")).isEqualTo("20000001");
    }

    private static MockHttpServletRequest request(String remote, String forwardedFor) {
        MockHttpServletRequest r = new MockHttpServletRequest("POST", "/api/orders");
        r.setRemoteAddr(remote);
        if (forwardedFor != null) r.addHeader("X-Forwarded-For", forwardedFor);
        return r;
    }
}
