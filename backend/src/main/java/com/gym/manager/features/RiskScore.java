package com.gym.manager.features;

import java.util.ArrayList;
import java.util.List;

/**
 * How likely a member is to leave, from 0 to 100. A transparent points formula, not a trained model:
 * every point comes with a reason that staff can read.
 *
 *   Absence       2.5 points per day since the last visit, up to 40
 *   Visit trend   up to 25, by how much visits fell in the last 14 days against the 14 before
 *   Expiry        20 if expired or within 7 days, 10 if within 14
 *   Payment       10 if pending
 *   Streak        5 if there is none
 */
public record RiskScore(int score, String level, List<String> reasons) {

    public static RiskScore of(long daysAbsent, long recentVisits, long previousVisits,
                               Long daysToExpiry, boolean paymentPending, int streak) {
        double points = Math.min(40, Math.max(0, daysAbsent) * 2.5);
        List<String> reasons = new ArrayList<>();
        if (daysAbsent >= 5) reasons.add("No visit for " + days(daysAbsent));

        if (previousVisits >= 2 && recentVisits < previousVisits) {
            double drop = 1 - (double) recentVisits / previousVisits;
            points += 25 * drop;
            reasons.add("Visits down " + Math.round(drop * 100) + "% (" + previousVisits + " to " + recentVisits + " in 14 days)");
        }
        if (daysToExpiry != null && daysToExpiry <= 14) {
            points += daysToExpiry <= 7 ? 20 : 10;
            reasons.add(daysToExpiry < 0 ? "Membership expired " + days(-daysToExpiry) + " ago"
                    : daysToExpiry == 0 ? "Membership expires today" : "Membership expires in " + days(daysToExpiry));
        }
        if (paymentPending) {
            points += 10;
            reasons.add("Payment pending");
        }
        if (streak == 0) {
            points += 5;
            reasons.add("No active streak");
        }
        int score = (int) Math.round(points);
        return new RiskScore(score, score >= 60 ? "High" : score >= 35 ? "Medium" : "Low", reasons);
    }

    private static String days(long n) {
        return n + (n == 1 ? " day" : " days");
    }
}
