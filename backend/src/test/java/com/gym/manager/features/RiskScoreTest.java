package com.gym.manager.features;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class RiskScoreTest {

    @Test void aRegularMemberScoresZero() {
        RiskScore r = RiskScore.of(0, 8, 8, 120L, false, 6);
        assertEquals(0, r.score());
        assertEquals("Low", r.level());
        assertTrue(r.reasons().isEmpty());
    }

    @Test void everythingWrongScoresOneHundred() {
        // 40 absence + 25 trend + 20 expiry + 10 payment + 5 streak
        assertEquals(100, RiskScore.of(30, 0, 6, -3L, true, 0).score());
    }

    @Test void pointsAddUpAsDocumented() {
        // 6 days * 2.5 = 15, visits halved = 12.5, 10 days to expiry = 10, total 37.5
        RiskScore r = RiskScore.of(6, 3, 6, 10L, false, 2);
        assertEquals(38, r.score());
        assertEquals("Medium", r.level());
        assertEquals(3, r.reasons().size());
    }

    @Test void moreVisitsNeverAddRisk() {
        assertEquals(0, RiskScore.of(0, 9, 3, null, false, 1).score());
    }
}
