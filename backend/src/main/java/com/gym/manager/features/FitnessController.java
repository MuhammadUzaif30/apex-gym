package com.gym.manager.features;

import com.gym.manager.models.Attendance;
import com.gym.manager.models.Member;
import com.gym.manager.models.WorkoutSession;
import com.gym.manager.repositories.AttendanceRepository;
import com.gym.manager.repositories.MemberRepository;
import com.gym.manager.repositories.WorkoutSessionRepository;
import io.jsonwebtoken.Claims;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

/** Rep Counter history, achievements and the monthly leaderboard. The member always comes from the login token. */
@RestController
@RequestMapping("/api/fitness")
public class FitnessController {

    private static final Set<String> EXERCISES = Set.of("SQUAT", "CURL", "PUSHUP");

    private final WorkoutSessionRepository workouts;
    private final AttendanceRepository attendance;
    private final MemberRepository members;

    public FitnessController(WorkoutSessionRepository workouts, AttendanceRepository attendance, MemberRepository members) {
        this.workouts = workouts;
        this.attendance = attendance;
        this.members = members;
    }

    public record WorkoutRequest(String exercise, int reps, int durationSeconds, int formScore) {}

    @PostMapping("/workouts")
    public ResponseEntity<?> save(@RequestBody WorkoutRequest r, Authentication auth) {
        if (r.exercise() == null || !EXERCISES.contains(r.exercise()) || r.reps() < 1 || r.reps() > 500
                || r.durationSeconds() < 1 || r.durationSeconds() > 7200 || r.formScore() < 0 || r.formScore() > 100) {
            return ResponseEntity.badRequest().body(Map.of("error", "This workout could not be saved."));
        }
        Set<String> before = unlockedIds(memberId(auth));
        workouts.save(new WorkoutSession(null, memberId(auth), r.exercise(), r.reps(), r.durationSeconds(), r.formScore(), LocalDateTime.now()));
        return ResponseEntity.ok(Map.of("newBadges", badges(memberId(auth)).stream()
                .filter(b -> b.unlocked() && !before.contains(b.id())).toList()));
    }

    @GetMapping("/workouts")
    public List<WorkoutSession> history(Authentication auth) {
        return workouts.findByMemberIdOrderByCreatedAtDesc(memberId(auth));
    }

    @GetMapping("/achievements")
    public Map<String, Object> achievements(Authentication auth) {
        return Map.of("badges", badges(memberId(auth)), "leaderboard", leaderboard(memberId(auth)));
    }

    public record Badge(String id, String name, String description, long progress, long target, boolean unlocked) {}

    private List<Badge> badges(String memberId) {
        Member member = members.findById(memberId).orElseThrow();
        List<Attendance> visits = attendance.findByMemberIdOrderByCheckInTimeDesc(memberId);
        List<WorkoutSession> sessions = workouts.findByMemberIdOrderByCreatedAtDesc(memberId);
        long reps = sessions.stream().mapToLong(WorkoutSession::reps).sum();
        long early = visits.stream().filter(v -> v.getCheckInTime() != null && v.getCheckInTime().getHour() < 8).count();
        long late = visits.stream().filter(v -> v.getCheckInTime() != null && v.getCheckInTime().getHour() >= 20).count();
        long cleanSets = sessions.stream().filter(s -> s.reps() >= 5 && s.formScore() >= 90).count();
        return List.of(
                badge("first-visit", "First Step", "Check in for the first time", visits.size(), 1),
                badge("streak-5", "On Fire", "Reach a 5-visit streak", member.getStreakCount(), 5),
                badge("streak-14", "Unstoppable", "Reach a 14-visit streak", member.getStreakCount(), 14),
                badge("visits-25", "Regular", "Check in 25 times", visits.size(), 25),
                badge("early-bird", "Early Bird", "Check in before 8 AM, 5 times", early, 5),
                badge("night-owl", "Night Owl", "Check in after 8 PM, 5 times", late, 5),
                badge("first-reps", "Camera Ready", "Finish a Rep Counter set", sessions.size(), 1),
                badge("reps-100", "Century", "Count 100 reps", reps, 100),
                badge("reps-500", "Rep Machine", "Count 500 reps", reps, 500),
                badge("clean-form", "Clean Form", "Finish a set of 5+ reps with 90% full range", cleanSets, 1));
    }

    private static Badge badge(String id, String name, String description, long progress, long target) {
        return new Badge(id, name, description, Math.min(progress, target), target, progress >= target);
    }

    private Set<String> unlockedIds(String memberId) {
        Set<String> ids = new HashSet<>();
        badges(memberId).stream().filter(Badge::unlocked).forEach(b -> ids.add(b.id()));
        return ids;
    }

    /** This month: 10 points per visit and 1 point per 5 reps. Other members show as first name and initial. */
    private List<Map<String, Object>> leaderboard(String me) {
        LocalDate monthStart = LocalDate.now().withDayOfMonth(1);
        Map<String, Integer> visits = new HashMap<>(), reps = new HashMap<>();
        attendance.findAll().stream().filter(a -> a.getCheckInDate() != null && a.getCheckInDate().compareTo(monthStart.toString()) >= 0)
                .forEach(a -> visits.merge(a.getMemberId(), 1, Integer::sum));
        workouts.findAll().stream().filter(w -> !w.createdAt().toLocalDate().isBefore(monthStart))
                .forEach(w -> reps.merge(w.memberId(), w.reps(), Integer::sum));

        List<Map<String, Object>> rows = new ArrayList<>();
        for (Member m : members.findByRole("ROLE_MEMBER")) {
            int v = visits.getOrDefault(m.getId(), 0), r = reps.getOrDefault(m.getId(), 0);
            if (v == 0 && r == 0) continue;
            rows.add(Map.of("name", shortName(m.getName()), "me", m.getId().equals(me), "visits", v, "reps", r, "points", v * 10 + r / 5));
        }
        rows.sort(Comparator.comparingInt((Map<String, Object> x) -> (int) x.get("points")).reversed());
        return rows;
    }

    private static String shortName(String name) {
        String[] parts = name.trim().split("\\s+");
        return parts.length < 2 ? parts[0] : parts[0] + " " + parts[parts.length - 1].charAt(0) + ".";
    }

    private static String memberId(Authentication auth) {
        return ((Claims) auth.getDetails()).get("memberId", String.class);
    }
}
