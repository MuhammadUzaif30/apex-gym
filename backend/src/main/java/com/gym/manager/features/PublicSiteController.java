package com.gym.manager.features;

import com.gym.manager.models.ContactMessage;
import com.gym.manager.repositories.AttendanceRepository;
import com.gym.manager.repositories.ContactMessageRepository;
import com.gym.manager.repositories.MemberRepository;
import com.gym.manager.repositories.WorkoutSessionRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import static com.gym.manager.features.ShopController.clean;

/** Live numbers for the home page, plus the contact form and newsletter inbox. */
@RestController
public class PublicSiteController {

    private final MemberRepository members;
    private final AttendanceRepository attendance;
    private final WorkoutSessionRepository workouts;
    private final ContactMessageRepository messages;

    public PublicSiteController(MemberRepository members, AttendanceRepository attendance,
                                WorkoutSessionRepository workouts, ContactMessageRepository messages) {
        this.members = members;
        this.attendance = attendance;
        this.workouts = workouts;
        this.messages = messages;
    }

    @GetMapping("/api/public/stats")
    public Map<String, Long> stats() {
        long activeMembers = members.findByStatus("Active").stream().filter(m -> "ROLE_MEMBER".equals(m.getRole())).count();
        return Map.of(
                "checkInsToday", attendance.countByCheckInDate(LocalDate.now().toString()),
                "activeMembers", activeMembers,
                "totalVisits", attendance.count(),
                "repsCounted", workouts.findAll().stream().mapToLong(w -> w.reps()).sum());
    }

    public record MessageRequest(String type, String name, String email, String message) {}

    @PostMapping("/api/contact")
    public ResponseEntity<?> send(@RequestBody MessageRequest request) {
        boolean newsletter = "NEWSLETTER".equals(request.type());
        String name = clean(request.name(), 80), email = clean(request.email(), 120), text = clean(request.message(), 2000);
        if (!email.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]{2,}$")) return error("Please enter a valid email address.");
        if (!newsletter && (name.length() < 2 || text.length() < 5)) return error("Please enter your name and a message.");
        messages.save(new ContactMessage(null, newsletter ? "NEWSLETTER" : "CONTACT", name, email, text, false, LocalDateTime.now()));
        return ResponseEntity.ok(Map.of("success", true));
    }

    @GetMapping("/api/contact")
    @PreAuthorize("hasRole('ADMIN')")
    public List<ContactMessage> inbox() {
        return messages.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    @PatchMapping("/api/contact/{id}/handled")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> markHandled(@PathVariable String id) {
        ContactMessage m = messages.findById(id).orElse(null);
        if (m == null) return error("Message not found.");
        return ResponseEntity.ok(messages.save(
                new ContactMessage(m.id(), m.type(), m.name(), m.email(), m.message(), true, m.createdAt())));
    }

    private static ResponseEntity<Map<String, String>> error(String message) {
        return ResponseEntity.badRequest().body(Map.of("error", message));
    }
}
