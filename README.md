# Apex Gym

A gym website with a member app and an admin panel. It checks members in, counts their reps through the camera, and flags who is about to leave.

![Home page](docs/screenshots/home.png)

## Features

**Visitors**: programs, pricing, blog, and a shop with cart, checkout and order tracking.

**Members**: QR check-in, streaks, badges, a leaderboard, renewals, a food diary and a camera rep counter.

**Admins**: live gate screen, churn risk scores, no-show list, payments, receipts and shop orders.

## Screenshots

| Smart insights | Rep counter |
| --- | --- |
| ![Smart insights](docs/screenshots/insights.png) | ![Rep counter](docs/screenshots/rep-counter.jpg) |
| **Live gate** | **Member home** |
| ![Live gate](docs/screenshots/gate.png) | ![Member home](docs/screenshots/member-home.png) |
| **Shop** | **Achievements** |
| ![Shop](docs/screenshots/shop.png) | ![Achievements](docs/screenshots/achievements.png) |

## Stack

React, Vite, Tailwind CSS · Spring Boot 3, Java 17 · MongoDB · MediaPipe · Docker

## Run it

Needs Docker and Node.js 18+.

```bash
git clone https://github.com/MuhammadUzaif30/apex-gym.git
cd apex-gym
./start-demo.sh
```

Open http://localhost:5180 and log in with a demo account:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@gym.com` | `admin123` |
| Member | `john@example.com` | `member123` |

The script creates `.env` with a random JWT secret. Ask Coach and the Calorie Scanner also need a `COHERE_API_KEY` in that file.

## Good to know

- Rep counting runs in the browser. Video is never uploaded.
- Gate codes are signed and change every 30 seconds, so a shared screenshot soon stops working.
- The risk score is a readable points formula, not AI.
- Payments and WhatsApp messages are simulated, and all members are sample data. This is a local demo, not ready for production.

Photo and library credits are in [CREDITS.md](CREDITS.md).
