package com.amperfume.api.ratelimit;

import com.amperfume.api.ratelimit.RateLimitProperties.Rule;
import lombok.extern.slf4j.Slf4j;

import java.time.Clock;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Fixed-window counters in this process. They are lost on restart and not shared, so a second
 * instance of the API would double every limit until this class is backed by a shared store.
 */
@Slf4j
public class RateLimitStore {

    private final Clock clock;
    private final int maxEntries;
    /** One map per rule, so a flood against one rule cannot push out the counters of another. */
    private final Map<String, LinkedHashMap<String, Window>> rules = new ConcurrentHashMap<>();

    public RateLimitStore(Clock clock, int maxEntries) {
        this.clock = clock;
        this.maxEntries = Math.max(1, maxEntries);
    }

    /** Counts one request. Returns 0 when it is allowed, otherwise the seconds to wait. */
    public long hit(String ruleName, String key, Rule rule) {
        LinkedHashMap<String, Window> seen = rules.computeIfAbsent(ruleName, n -> new LinkedHashMap<>());
        long now = clock.millis();
        synchronized (seen) {
            Window w = seen.get(key);
            if (w == null || w.endsAt <= now) {
                seen.remove(key);
                makeRoom(seen, now);
                w = new Window(now + rule.window().toMillis());
                seen.put(key, w);
            }
            if (w.count < rule.limit()) {
                w.count++;
                return 0;
            }
            if (!w.refused) {
                w.refused = true;
                log.warn("security event=rate_limited rule={}", ruleName);
            }
            return Math.max(1, (w.endsAt - now + 999) / 1000);
        }
    }

    /** Windows of one rule are equally long, so the oldest entry is always the first to end. */
    private void makeRoom(LinkedHashMap<String, Window> seen, long now) {
        Iterator<Window> oldest = seen.values().iterator();
        while (oldest.hasNext()) {
            if (oldest.next().endsAt > now && seen.size() < maxEntries) return;
            oldest.remove();
        }
    }

    int size(String ruleName) {
        LinkedHashMap<String, Window> seen = rules.get(ruleName);
        if (seen == null) return 0;
        synchronized (seen) {
            return seen.size();
        }
    }

    private static final class Window {
        private final long endsAt;
        private int count;
        private boolean refused;

        private Window(long endsAt) {
            this.endsAt = endsAt;
        }
    }
}
