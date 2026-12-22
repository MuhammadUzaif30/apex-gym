package com.gym.manager.features;

import com.gym.manager.models.Attendance;
import com.gym.manager.models.Member;
import com.gym.manager.models.Membership;
import com.gym.manager.models.Payment;
import com.gym.manager.repositories.AttendanceRepository;
import com.gym.manager.repositories.MemberRepository;
import com.gym.manager.repositories.MembershipRepository;
import com.gym.manager.repositories.PaymentRepository;
import com.gym.manager.services.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

/** Charts and churn risk for the owner. Admin only (see SecurityConfig). */
@RestController
@RequestMapping("/api/insights")
public class InsightsController {

    private static final int HEATMAP_DAYS = 56;

    private final MemberRepository members;
    private final MembershipRepository memberships;
    private final AttendanceRepository attendance;
    private final PaymentRepository payments;
    private final NotificationService notifications;

    public InsightsController(MemberRepository members, MembershipRepository memberships, AttendanceRepository attendance,
                              PaymentRepository payments, NotificationService notifications) {
        this.members = members;
        this.memberships = memberships;
        this.attendance = attendance;
        this.payments = payments;
        this.notifications = notifications;
    }

    @GetMapping
    public Map<String, Object> insights() {
        LocalDate today = LocalDate.now();
        List<Attendance> visits = attendance.findAll();

        Map<String, Double> revenue = new LinkedHashMap<>();
        for (int i = 5; i >= 0; i--) revenue.put(YearMonth.from(today).minusMonths(i).toString(), 0.0);
        for (Payment p : payments.findByStatus("Paid")) {
            if (p.getPaymentDate() != null) {
                revenue.computeIfPresent(YearMonth.from(p.getPaymentDate()).toString(), (k, v) -> v + p.getAmount());
            }
        }

        Map<String, Integer> daily = new LinkedHashMap<>();
        for (int i = 29; i >= 0; i--) daily.put(today.minusDays(i).toString(), 0);
        int[][] heatmap = new int[7][24]; // Monday first
        for (Attendance v : visits) {
            daily.computeIfPresent(v.getCheckInDate(), (k, n) -> n + 1);
            if (v.getCheckInTime() != null && v.getCheckInTime().toLocalDate().isAfter(today.minusDays(HEATMAP_DAYS))) {
                heatmap[v.getCheckInTime().getDayOfWeek().getValue() - 1][v.getCheckInTime().getHour()]++;
            }
        }

        Map<String, List<LocalDate>> datesByMember = visits.stream().filter(v -> v.getCheckInDate() != null)
                .collect(Collectors.groupingBy(Attendance::getMemberId,
                        Collectors.mapping(v -> LocalDate.parse(v.getCheckInDate()), Collectors.toList())));
        List<Map<String, Object>> risks = members.findAll().stream()
                .filter(m -> "ROLE_MEMBER".equals(m.getRole()) && Set.of("Active", "Expired").contains(String.valueOf(m.getStatus())))
                .map(m -> risk(m, datesByMember.getOrDefault(m.getId(), List.of()), today))
                .sorted(Comparator.comparingInt((Map<String, Object> r) -> (int) r.get("score")).reversed())
                .toList();

        return Map.of("revenueByMonth", revenue, "visitsByDay", daily, "heatmap", heatmap, "heatmapDays", HEATMAP_DAYS, "risks", risks);
    }

    private Map<String, Object> risk(Member m, List<LocalDate> dates, LocalDate today) {
        Optional<Membership> ms = memberships.findTopByMemberIdOrderByStartDateDescIdDesc(m.getId());
        LocalDate lastSeen = m.getLastVisitDate() != null ? LocalDate.parse(m.getLastVisitDate())
                : m.getCreatedAt() != null ? m.getCreatedAt().toLocalDate() : today;
        Long toExpiry = ms.map(Membership::getExpiryDate).map(d -> ChronoUnit.DAYS.between(today, LocalDate.parse(d))).orElse(null);
        RiskScore risk = RiskScore.of(ChronoUnit.DAYS.between(lastSeen, today),
                dates.stream().filter(d -> d.isAfter(today.minusDays(14))).count(),
                dates.stream().filter(d -> d.isAfter(today.minusDays(28)) && !d.isAfter(today.minusDays(14))).count(),
                toExpiry, ms.map(x -> "Pending".equals(x.getPaymentStatus())).orElse(false), m.getStreakCount());
        return Map.of("memberId", m.getId(), "memberName", m.getName(), "memberCode", String.valueOf(m.getMemberCode()),
                "score", risk.score(), "level", risk.level(), "reasons", risk.reasons());
    }

    /** Sends the (simulated) WhatsApp expiry reminder for one member. */
    @PostMapping("/expiry-reminder/{memberId}")
    public ResponseEntity<?> remind(@PathVariable String memberId) {
        Member m = members.findById(memberId).orElse(null);
        Membership ms = memberships.findTopByMemberIdOrderByStartDateDescIdDesc(memberId).orElse(null);
        if (m == null || ms == null || ms.getExpiryDate() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "No membership found for this member."));
        }
        boolean sent = notifications.sendExpiryReminder(m.getPhone(), m.getName(),
                ChronoUnit.DAYS.between(LocalDate.now(), LocalDate.parse(ms.getExpiryDate())),
                ms.getExpiryDate(), String.valueOf(ms.getPlanName()), m.isConsentGiven());
        return sent ? ResponseEntity.ok(Map.of("success", true))
                : ResponseEntity.badRequest().body(Map.of("error", m.getName() + " has opted out of notifications."));
    }
}
