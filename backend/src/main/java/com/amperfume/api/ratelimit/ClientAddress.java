package com.amperfume.api.ratelimit;

import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletRequestWrapper;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.web.util.matcher.IpAddressMatcher;

import java.net.Inet6Address;
import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.regex.Pattern;

/** Finds who is calling. X-Forwarded-For counts only when it was written by a proxy we configured. */
@Slf4j
public class ClientAddress {

    private static final Pattern IPV4 = Pattern.compile("\\d{1,3}(\\.\\d{1,3}){3}");

    private final List<IpAddressMatcher> trustedProxies;
    private final AtomicBoolean warned = new AtomicBoolean();

    public ClientAddress(List<String> trustedProxies) {
        this.trustedProxies = trustedProxies.stream()
                .map(String::trim).filter(s -> !s.isEmpty()).map(IpAddressMatcher::new).toList();
    }

    /** A key for the caller: the IPv4 address, or the /64 network of an IPv6 address. */
    public String of(HttpServletRequest request) {
        // Spring's ForwardedHeaderFilter rewrites the address from headers anyone can send, so look underneath it.
        ServletRequest raw = request;
        while (raw instanceof ServletRequestWrapper wrapper) raw = wrapper.getRequest();
        HttpServletRequest http = (HttpServletRequest) raw;

        InetAddress client = parse(http.getRemoteAddr());
        if (client == null) return "unknown";
        if (isTrusted(client)) {
            List<String> hops = new ArrayList<>();
            for (String line : Collections.list(http.getHeaders("X-Forwarded-For"))) {
                hops.addAll(List.of(line.split(",")));
            }
            // Each proxy appends on the right; the first one that is not ours is the caller.
            for (int i = hops.size() - 1; i >= 0; i--) {
                InetAddress hop = parse(hops.get(i));
                if (hop == null) break;
                client = hop;
                if (!isTrusted(hop)) break;
            }
        }
        else if (isPrivate(client) && http.getHeader("X-Forwarded-For") != null && warned.compareAndSet(false, true)) {
            // Behind a host's proxy every customer looks like the proxy, so together they use up one limit.
            log.warn("security event=proxy_not_trusted: all callers share one limit, set app.rate-limit.trusted-proxies");
        }
        return key(client);
    }

    private static boolean isPrivate(InetAddress a) {
        return a.isLoopbackAddress() || a.isSiteLocalAddress() || (a instanceof Inet6Address && (a.getAddress()[0] & 0xfe) == 0xfc);
    }

    private boolean isTrusted(InetAddress address) {
        return trustedProxies.stream().anyMatch(m -> m.matches(address.getHostAddress()));
    }

    /** Accepts literal addresses only, so a header can never cause a DNS lookup. */
    private static InetAddress parse(String text) {
        String s = text == null ? "" : text.trim();
        int scope = s.indexOf('%');
        if (scope >= 0) s = s.substring(0, scope);
        if (s.length() > 45 || !(s.indexOf(':') >= 0 || IPV4.matcher(s).matches())) return null;
        try {
            return InetAddress.getByName(s);
        } catch (UnknownHostException e) {
            return null;
        }
    }

    private static String key(InetAddress address) {
        if (!(address instanceof Inet6Address)) return address.getHostAddress();
        StringBuilder network = new StringBuilder("v6:");
        for (int i = 0; i < 8; i++) network.append(String.format("%02x", address.getAddress()[i]));
        return network.toString();
    }
}
