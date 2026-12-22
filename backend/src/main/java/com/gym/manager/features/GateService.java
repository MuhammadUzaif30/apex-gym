package com.gym.manager.features;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Rotating gate QR and live gate screen.
 *
 * The QR holds the current 30-second window number and an HMAC signature of it. Nothing is stored:
 * the server recomputes the signature, so a code cannot be forged and a shared screenshot soon stops working.
 */
@Service
public class GateService {

    public static final String PREFIX = "GYMLIVE.";
    public static final int WINDOW_SECONDS = 30;
    /** A code scanned just before it rotates still works this long, to allow for slow cameras. */
    static final int GRACE_SECONDS = 10;

    private final byte[] secret;
    private final Clock clock;
    private final List<SseEmitter> screens = new CopyOnWriteArrayList<>();

    @org.springframework.beans.factory.annotation.Autowired
    public GateService(@Value("${gym.jwt.secret}") String secret) {
        this(secret, Clock.systemUTC());
    }

    GateService(String secret, Clock clock) {
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
        this.clock = clock;
    }

    public Map<String, Object> currentCode() {
        long now = clock.millis();
        long window = now / 1000 / WINDOW_SECONDS;
        return Map.of("token", PREFIX + window + "." + sign(window),
                "expiresInMs", (window + 1) * WINDOW_SECONDS * 1000 - now,
                "windowSeconds", WINDOW_SECONDS);
    }

    public boolean isValid(String token) {
        if (token == null || !token.startsWith(PREFIX)) return false;
        String[] parts = token.substring(PREFIX.length()).split("\\.", -1);
        if (parts.length != 2 || !parts[0].matches("\\d{1,12}")) return false;
        long window = Long.parseLong(parts[0]);
        long now = clock.millis() / 1000;
        boolean fresh = now >= window * WINDOW_SECONDS && now < (window + 1) * WINDOW_SECONDS + GRACE_SECONDS;
        // Constant-time comparison, so timing reveals nothing about the signature
        return fresh && MessageDigest.isEqual(sign(window).getBytes(StandardCharsets.UTF_8), parts[1].getBytes(StandardCharsets.UTF_8));
    }

    private String sign(long window) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(("apex-gate|" + window).getBytes(StandardCharsets.UTF_8)), 0, 12);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    // ─── Live screen (Server-Sent Events) ───

    public SseEmitter connect() {
        SseEmitter screen = new SseEmitter(0L);
        screen.onCompletion(() -> screens.remove(screen));
        screen.onTimeout(() -> screens.remove(screen));
        screen.onError(e -> screens.remove(screen));
        screens.add(screen);
        send(screen, "ready", Map.of());
        return screen;
    }

    public void announceEntry(String memberName, String memberCode, int streak, String source) {
        broadcast(memberName, Map.of("allowed", true, "memberCode", memberCode, "streak", streak, "source", source));
    }

    public void announceRefusal(String memberName, String reason) {
        broadcast(memberName, Map.of("allowed", false, "reason", reason));
    }

    private void broadcast(String memberName, Map<String, Object> details) {
        Map<String, Object> event = new LinkedHashMap<>(details);
        event.put("memberName", memberName);
        event.put("time", LocalDateTime.now().toString());
        screens.forEach(s -> send(s, "gate", event));
    }

    /** Keeps connections open and drops screens that were closed. */
    @Scheduled(fixedRate = 15000)
    public void heartbeat() {
        screens.forEach(s -> send(s, "ping", Map.of()));
    }

    private void send(SseEmitter screen, String name, Object data) {
        try {
            screen.send(SseEmitter.event().name(name).data(data));
        } catch (Exception e) {
            screens.remove(screen);
        }
    }
}
