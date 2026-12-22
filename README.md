# APEX GYM - Full-Stack Gym Management & Member Retention Operating System

A modern, production-grade gym management web application built with **Spring Boot (Java 17+)**, **React.js + Tailwind CSS**, and **MongoDB** (database: `gym_manager_db`, compatible with MongoDB Compass).

---

## 🏋️‍♂️ Highlights & Core Architecture

- **Dark Athletic Gym Aesthetic**: High-contrast slate charcoal (`#0a0d14`, `#111622`), accents (brand pink `#ff2d78`, Emerald `#22c55e`, Crimson `#ef4444`, Cyan `#06b6d4`), responsive mobile-first navigation.
- **Spring Boot 3.2+ Backend**: RESTful APIs, Spring Data MongoDB, BCrypt password hashing, stateless JWT authentication, and CORS security.
- **MongoDB**: runs in Docker through `docker-compose.yml`. An in-memory server is also available for development (`MONGODB_EMBEDDED_ENABLED=true`, off by default).
- **Scheduled Automations (`@Scheduled`)**:
  - `9:00 AM`: Daily Expiry Reminder Job (scans 7-day, 3-day, and today expiries, checks privacy consent, dispatches WhatsApp template).
  - `8:00 AM`: Daily No-Show Red-List Scanner (tracks active members absent 10+ days without duplicate case creation).
  - `9:00 PM`: Daily Owner Summary Report (compiles total, active, expired, pending dues, check-ins, and red-list cases into structured log/email payload).
- **Retention & Churn Prevention Engine**:
  - Automatically isolates active members absent 10+ days into tiers: **10–14 days**, **15–21 days**, **22+ days**.
  - Logs staff follow-up outcomes (*Will return, Injured, Travelling, Timing issue, Unhappy, No response, Cancelled*).
  - **Auto-resolves** the red-list case when the member visits and checks in.
- **Gate Turnstile QR Scanner & Protection**:
  - Instant gate check-in simulation with 2-hour duplicate scan protection.
  - Expired and Paused membership blocking.
  - Fair streak counter logic (1 rest day does not reset streak; pauses preserve record).
- **Payments & Renewals Ledger**:
  - Idempotent Cash/UPI front-desk settlement.
  - Accurate expiry date extension (chains from current expiry if active, or from today if already expired).
  - Generates official tax receipt ID (`REC-YYYYMMDD-XXXX`) and printable receipt view.
  - Simulated Razorpay / Stripe webhook processing (`/api/webhooks/payment`).

---

## 👥 Demo User Credentials

| Role | Identifier / Email | Password | Pre-configured Data |
|---|---|---|---|
| **Admin / Owner** | `admin@gym.com` or `+19876543210` | `admin123` | Full administrative control, KPI reports, member management, red-list intervention |
| **Member (Active)** | `john@example.com` or `+1555010001` | `member123` | John Doe (`GYM-001`), Gold Plan, 5-day workout streak |
| **Member (Expiring Soon)** | `michael@example.com` or `+1555010003` | `member123` | Michael Scott (`GYM-003`), Bronze Plan expiring in 3 days |
| **Member (Expired)** | `jim@example.com` or `+1555010005` | `member123` | Jim Halpert (`GYM-005`), Expired 5 days ago (Gate access blocked) |
| **Member (Red-List Absent)** | `stanley@example.com` or `+1555010007` | `member123` | Stanley Hudson (`GYM-007`), Absent 11 days (Auto-resolves upon check-in) |

---

## 🗺️ Page Structure (9 Complete Pages)

### A. Auth & Public Pages
1. **Login Page (`/login`)**: Role-based login via Email or Phone Number with one-click demo role prefill chips.
2. **Public Walk-in Registration (`/register-member`)**: Quick walk-in enrollment form with auto-formatted phone, plan picker, live month-end clamped expiry preview, and mandatory WhatsApp notification consent. Saves as `Pending` payment.

### Website and standout features
- **Public site**: home page, 5 programs, coaches, live pricing, blog, contact form, FAQ and legal pages.
- **Shop** (`/shop`): search, wishlist, cart, cash-on-delivery checkout and order tracking. Prices and stock are checked on the server.
- **AI Rep Counter** (`/member/rep-counter`), **Achievements** (`/member/achievements`), **Payment History** (`/member/payments`).
- **Live Gate Screen** (`/admin/gate`), **Smart Insights** (`/admin/insights`), **Shop Orders**, **Messages**, **WhatsApp Log**, **Activity Log**.
- **Installable app** (PWA). It stores only an offline page, never old data.

### B. Admin / Owner Portal
3. **Admin Dashboard (`/admin/dashboard`)**: 6 Top KPI cards, today's/upcoming expiring memberships list, real-time gate attendance feed, and a "Trigger Daily Summary Report" on-demand button.
4. **Members & Plans Management (`/admin/members`)**: Searchable/filterable member directory (All, Active, Expired, Paused, Pending Payment), Edit profile, Pause/Freeze (Medical/Travel), Assisted Check-in (mandatory staff reason), Delete, and Plans Configuration section (create/edit plans).
5. **No-Show Red List (`/admin/red-list`)**: 10+ days absent members filterable by 10-14, 15-21, and 22+ days, quick "Send WhatsApp" simulated template action, "Log Follow-up Outcome" modal, and auto-resolution explanation.
6. **Payments & Renewals Ledger (`/admin/payments`)**: Filterable transaction log (All, Paid, Pending, Failed, Refunded), "Mark Cash/UPI Paid" button that generates official receipt ID and extends expiry accurately, and printable tax invoice receipt modal.

### C. Member Portal
7. **Member Home & QR Check-in (`/member/home`)**: Digital VIP gate pass card, days remaining meter, weekly workout goal progress bar, fair streak counter, turnstile QR scanner simulation with 2-hour duplicate cooldown protection, and live attendance history.
8. **Membership Renewal (`/member/renew`)**: Displays current status, renewal options (3, 6, 12 months) with base price, discount, and net payable fee, simulated Razorpay/Stripe checkout modal, idempotent webhook endpoint processing, and downloadable receipt.
9. **Add-ons Store & Privacy Settings (`/member/addons`)**: Add-ons categorized into Personal Training (PT), Diet Plans, and Protein & Supplements (never pre-selected). Buy add-on flow, active session countdown tracker, and WhatsApp/Email privacy toggle switch with instant backend synchronization.

---

## 🔌 API Endpoints Summary

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/auth/login` | Authenticate with Email or Phone + Password | Public |
| `GET` | `/api/auth/me` | Current authenticated user profile | Authenticated |
| `POST` | `/api/members/register-public` | Walk-in registration (saves as Pending) | Public |
| `GET` | `/api/members` | Filterable member directory | Admin |
| `PUT` | `/api/members/{id}` | Update member details | Admin |
| `POST` | `/api/members/{id}/pause` | Freeze membership (Medical/Travel) | Admin |
| `POST` | `/api/members/{id}/resume` | Resume paused membership | Admin |
| `PUT` | `/api/members/{id}/consent` | Toggle WhatsApp notification consent | Authenticated |
| `POST` | `/api/attendance/qr-check-in` | Member gate QR check-in (2h duplicate lock) | Authenticated |
| `POST` | `/api/attendance/assisted-check-in/{id}` | Staff assisted check-in with reason | Admin |
| `GET` | `/api/red-list` | Absent members (ranges: All, 10-14, 15-21, 22+) | Admin |
| `POST` | `/api/red-list/{id}/follow-up` | Log follow-up outcome | Admin |
| `POST` | `/api/red-list/{id}/send-reminder` | Dispatch WhatsApp template reminder | Admin |
| `POST` | `/api/red-list/scan-now` | Manual trigger for scanner | Admin |
| `GET` | `/api/payments` | Full transaction ledger | Admin |
| `POST` | `/api/payments/mark-paid/{memberId}` | Mark Cash/UPI paid & extend expiry | Admin |
| `POST` | `/api/webhooks/payment` | Payment gateway webhook (idempotent) | Public |
| `GET` | `/api/reports/dashboard-summary` | Real-time KPI metrics & lists | Admin |
| `POST` | `/api/reports/daily-summary/trigger`| Manually trigger owner summary report | Admin |
| `GET` | `/api/addons` | Available add-ons catalog | Authenticated |
| `POST` | `/api/addons/{id}/purchase` | Purchase PT/Diet/Supplement add-on | Authenticated |
| `GET` | `/api/health` | Service health status | Public |

---

## 🚀 Running Locally

### Easiest way (Linux, macOS or WSL)
Needs Docker and Node.js 18+. Java, Maven and MongoDB run inside Docker.

```bash
./start-demo.sh           # start everything, then open http://localhost:5180
./start-demo.sh --reset   # same, but wipe and re-create the demo data first
./start-demo.sh --build   # same, but rebuild the backend after changing Java code
```

The first run creates `.env` with a random JWT secret. The first build downloads a few hundred MB.

**Ask Coach and Calorie Scanner** need a Cohere key. Create one at https://dashboard.cohere.com/api-keys, put it after
`COHERE_API_KEY=` in `.env`, then restart with `./start-demo.sh`. Everything else works without it.

### Without Docker
Needs JDK 17+, Maven, Node.js 18+ and a running MongoDB.

```bash
cd backend
export MONGODB_URI=mongodb://localhost:27017/gym_manager_db
export JWT_SECRET=any-random-text-of-at-least-32-characters
export DEMO_ADMIN_ENABLED=true   # creates admin@gym.com / admin123, local demos only
mvn spring-boot:run              # http://localhost:8080
```
```bash
cd frontend
npm install
npm run dev                      # http://localhost:5173, set API_TARGET if the backend is not on 8080
```

---

## 🎤 Demo Order

Run `./start-demo.sh --reset` on the day: expiry and absence dates are relative to the day the data is created.
Use a normal window for the admin and a private window for the member, so both stay logged in.

Practise steps 2 and 3 once with your own webcam: light and distance matter.

1. **Home page**: live numbers from the database, "See it in action", the goal quiz and the plans.
2. **Live Gate** (admin window, sidebar > Live Gate Screen, full screen). In the member window (John Doe) press
   **Open Camera to Scan QR**, or copy the code from the gate screen and paste it. The welcome appears on the gate
   screen at once. Wait 45 seconds and try the old code from another member: it is refused.
3. **AI Rep Counter** (member window): choose Squats, stand side-on with your whole body in view, do a few, save the set.
   Then open **Achievements** for badges and the leaderboard.
4. **Smart Insights** (admin): who is likely to leave and why, busiest hours, revenue. Open "How the score works".
5. **Red List**: send a reminder and log an outcome. Assisted check-in for Stanley (Members page) removes him from the list.
   Show the message in the **WhatsApp Log**.
6. **Shop**: order something as a visitor, move it forward in **Shop Orders**, then show the change on **Track Order**.
7. **Walk-In Registration**: add a member, then **Payments > Mark Paid** and show the receipt.
8. If there is time: renew with the simulated Safepay checkout, Food Diary, BMI Calculator, installing the app from the
   address bar, and **Ask Coach** and **Calorie Scanner** if the Cohere key is set.

### Questions you may be asked

- **How does the Rep Counter work?** Google's MediaPipe model finds 33 body points in each video frame, in the browser.
  Our code (`frontend/src/lib/repCounter.js`) turns them into a joint angle and counts each full swing down and up.
  It needs the working joints in view: filming from behind hides the arms and misses reps.
- **Why can't someone share the gate QR?** It holds a 30-second time window and an HMAC-SHA256 signature made with a
  secret only the server knows (`GateService.java`). The server refuses old or altered codes, with 10 seconds of grace.
- **How does the gate screen update without a refresh?** Server-Sent Events: the server pushes each check-in.
- **Is the risk score AI?** No. It is a points formula with readable reasons (`RiskScore.java`).
- **What is sample data?** Members, visits and payments are generated by the seeder. Coaches, address and contact
  details are invented. Photo sources are in `CREDITS.md`.

Payments and WhatsApp messages are simulated. This setup is for local demos: do not put it online as is.
