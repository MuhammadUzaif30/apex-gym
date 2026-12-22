package com.gym.manager.seeder;

import com.gym.manager.models.*;
import com.gym.manager.repositories.*;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

/** Demo products and history. Uses a fixed random seed, so every reset gives the same pattern. */
@Component
public class HistorySeeder {

    private static final int DAYS = 56;
    /** Busy before work and after work, quiet in between. */
    private static final int[] HOURS = {6, 7, 7, 7, 8, 8, 9, 11, 13, 16, 17, 17, 18, 18, 18, 19, 19, 19, 20, 21};

    private final ShopProductRepository products;
    private final MemberRepository members;
    private final MembershipRepository memberships;
    private final AttendanceRepository attendance;
    private final PaymentRepository payments;
    private final WorkoutSessionRepository workouts;

    public HistorySeeder(ShopProductRepository products, MemberRepository members, MembershipRepository memberships,
                         AttendanceRepository attendance, PaymentRepository payments, WorkoutSessionRepository workouts) {
        this.products = products;
        this.members = members;
        this.memberships = memberships;
        this.attendance = attendance;
        this.payments = payments;
        this.workouts = workouts;
    }

    void seedShop() {
        if (products.count() > 0) return;
        products.saveAll(List.of(
                product("whey-protein", "Whey Protein", "Supplements", 59, 69.0, 40, "product-1",
                        "A fast-mixing whey powder for after training.", "25 g protein per scoop", "30 servings", "Chocolate flavour"),
                product("steel-bottle", "Steel Gym Bottle", "Accessories", 14, null, 60, "product-2",
                        "Keeps water cold through the longest leg day.", "750 ml", "Double-wall steel", "Leak-proof lid"),
                product("gym-backpack", "Gym Backpack", "Accessories", 39, 49.0, 25, "product-3",
                        "Room for shoes, a towel and a laptop, with a clean look for work.", "24 litres", "Water-resistant", "Padded straps"),
                product("plate-set", "Training Plate Set", "Equipment", 119, null, 12, "product-4",
                        "Rubber-coated plates for a serious home setup.", "50 kg total", "Rubber coated", "Fits 50 mm bars"),
                product("resistance-kit", "Resistance Band Kit", "Equipment", 24, 29.0, 35, "product-5",
                        "Bands and light dumbbells for training anywhere.", "Band with handles", "Two light dumbbells", "Good for travel"),
                product("fitness-band", "Fitness Band", "Wearables", 34, null, 30, "product-6",
                        "Tracks steps, sleep and heart rate without getting in the way.", "Heart-rate sensor", "10-day battery", "Water-resistant"),
                product("daily-shake", "Daily Shake Mix", "Supplements", 44, 52.0, 28, "product-7",
                        "A balanced shake for busy mornings.", "Protein and fibre", "20 servings", "Berry flavour"),
                product("dumbbell-pair", "Dumbbell Pair", "Equipment", 49, null, 18, "product-8",
                        "The most useful equipment you can own.", "2 x 10 kg", "Hex shape, will not roll", "Knurled grip")));
    }

    private static ShopProduct product(String id, String name, String category, double price, Double old, int stock,
                                       String image, String description, String... features) {
        return new ShopProduct(id, name, category, price, old, stock, description, List.of(features), image);
    }

    void seedHistory() {
        Random random = new Random(42);
        LocalDate today = LocalDate.now();
        LocalDateTime now = LocalDateTime.now();
        List<Attendance> visits = new ArrayList<>();
        List<WorkoutSession> sessions = new ArrayList<>();
        List<Payment> past = new ArrayList<>();

        for (Member m : members.findByRole("ROLE_MEMBER")) {
            Membership ms = memberships.findTopByMemberIdOrderByStartDateDescIdDesc(m.getId()).orElseThrow();
            LocalDate start = LocalDate.parse(ms.getStartDate());
            m.setCreatedAt(start.atTime(10, 0));
            members.save(m);

            if (m.getLastVisitDate() != null) {
                LocalDate last = LocalDate.parse(m.getLastVisitDate());
                int usualHour = HOURS[random.nextInt(HOURS.length)];
                Set<LocalDate> days = new TreeSet<>();
                for (int i = 0; i < Math.max(1, m.getStreakCount()); i++) days.add(last.minusDays(i)); // matches the shown streak
                LocalDate beforeStreak = last.minusDays(Math.max(1, m.getStreakCount()) + 3L); // the gap that started the streak
                for (LocalDate d = today.minusDays(DAYS); d.isBefore(beforeStreak); d = d.plusDays(1)) {
                    if (random.nextInt(7) < m.getWeeklyGoal()) days.add(d);
                }
                for (LocalDate d : days) {
                    int hour = random.nextInt(3) == 0 ? HOURS[random.nextInt(HOURS.length)] : usualHour;
                    LocalDateTime time = d.atTime(hour, random.nextInt(60));
                    if (time.isAfter(now)) time = d.atStartOfDay().plusSeconds((long) (now.toLocalTime().toSecondOfDay() * 0.8));
                    visits.add(new Attendance(m.getId(), m.getName(), time, d.toString(), "QR_SCAN", null));
                    if (random.nextInt(3) == 0) {
                        String exercise = List.of("SQUAT", "CURL", "PUSHUP").get(random.nextInt(3));
                        sessions.add(new WorkoutSession(null, m.getId(), exercise, 8 + random.nextInt(13), 30 + random.nextInt(50),
                                70 + random.nextInt(31), time.plusMinutes(time.plusMinutes(20).isAfter(now) ? 0 : 20)));
                    }
                }
            }

            // Move the seeded payment to the day the plan started, and add the renewals before it
            if (!"Paid".equals(ms.getPaymentStatus())) continue;
            List<Payment> existing = payments.findByMemberIdOrderByPaymentDateDesc(m.getId());
            Payment current = existing.isEmpty() ? new Payment(m.getId(), m.getName(), ms.getFee(), "ONLINE", "Paid",
                    "TXN-SEED-" + m.getMemberCode(), null, ms.getPlanName()) : existing.get(0);
            date(current, start, random);
            past.add(current);
            int months = ms.getPlanName().startsWith("Monthly") ? 1 : ms.getPlanName().startsWith("Quarterly") ? 3 : 0;
            for (int i = 1; months > 0 && i * months <= 5; i++) {
                Payment p = new Payment(m.getId(), m.getName(), ms.getFee(), random.nextBoolean() ? "ONLINE" : "CASH", "Paid",
                        "TXN-SEED-" + m.getMemberCode() + "-" + i, null, ms.getPlanName());
                date(p, start.minusMonths((long) i * months), random);
                past.add(p);
            }
        }
        attendance.saveAll(visits);
        workouts.saveAll(sessions);
        payments.saveAll(past);
    }

    private static void date(Payment p, LocalDate day, Random random) {
        LocalDateTime time = day.atTime(9 + random.nextInt(9), random.nextInt(60));
        p.setPaymentDate(time.isAfter(LocalDateTime.now()) ? LocalDateTime.now() : time);
        p.setReceiptId("REC-" + day.toString().replace("-", "") + "-" + (1000 + random.nextInt(9000)));
    }
}
