package com.gym.manager.features;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.junit.jupiter.api.Assertions.*;

class GateServiceTest {

    private static final String SECRET = "test-secret-test-secret-test-secret";

    private static GateService at(long epochSecond, String secret) {
        return new GateService(secret, Clock.fixed(Instant.ofEpochSecond(epochSecond), ZoneOffset.UTC));
    }

    private final String token = (String) at(3000, SECRET).currentCode().get("token"); // window is 3000 to 3029

    @Test void acceptsAFreshCode() {
        assertTrue(at(3000, SECRET).isValid(token));
        assertTrue(at(3029, SECRET).isValid(token));
    }

    @Test void allowsTenSecondsOfGraceThenExpires() {
        assertTrue(at(3039, SECRET).isValid(token));
        assertFalse(at(3040, SECRET).isValid(token));
    }

    @Test void refusesCodesFromTheFutureOrAnotherSecret() {
        assertFalse(at(2999, SECRET).isValid(token));
        assertFalse(at(3000, "other-secret-other-secret-other-secret").isValid(token));
    }

    @Test void refusesAlteredCodes() {
        GateService gate = at(3030, SECRET);
        assertFalse(gate.isValid(token.replace("GYMLIVE.100.", "GYMLIVE.101."))); // old signature on a newer window
        assertFalse(gate.isValid(token + "0"));
        for (String bad : new String[]{null, "", "GYMLIVE.", "GYMLIVE.x.y", "GYMLIVE.101", "GYMLIVE.-1.ab"}) assertFalse(gate.isValid(bad));
    }
}
