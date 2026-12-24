# IDYEE — Smart Access & Gate Entry Platform

Full-stack **IDYEE** application built from both design prototypes — adopting the refined **Purple Professional v2** UI design system consistently branded as **IDYEE**, with **all functionality from both prototypes combined** (including the restored **Add Table** custom gate fields modal, working **Activity date filter**, **Gate & Event Sub-Admin logins**, **Event ID Card builder**, **pending approval workflow**, **CSV reports**, and **real camera QR scanning**).

## Architecture

```text
IDYEE/
├── backend/              # Node.js + Express 5 + TypeScript + Prisma + PostgreSQL REST API
│   ├── prisma/
│   │   ├── schema.prisma # Normalized PostgreSQL schema (orgs, gates, entries, events, sub-admins, OTP, support)
│   │   └── seed.ts       # Demo seed data
│   ├── src/              # Config, auth/JWT middleware, Zod validation, routes
│   ├── tests/            # Unit tests (ID generation, CSV injection protection, QR payloads, JWT/bcrypt)
│   └── Dockerfile
├── mobile/               # React Native (Expo) + TypeScript — Android Play Store / iOS / Web
│   ├── App.tsx
│   ├── app.json          # Android package (com.idyee.app), permissions, adaptive icon, splash
│   ├── eas.json          # EAS Build profiles (development, preview APK, production AAB)
│   ├── assets/           # Icon, adaptive icon, splash, favicon
│   └── src/
│       ├── api/          # REST API client + Offline Demo Mode store
│       ├── components/   # Vector SVG icons, BrandLockup, UI primitives, real QR generator
│       ├── context/      # Unified AppContext (Live PostgreSQL API or Offline Demo Mode)
│       └── screens/      # Welcome, Auth, Admin Dashboard, Sub-Admin, Events, Individual Mobile App
├── docker-compose.yml    # PostgreSQL 16 + optional backend container
├── PLAY_STORE_CHECKLIST.md
└── PRIVACY_POLICY.md
```

## Quick Start

### 1. Start PostgreSQL (via Docker)
```powershell
npm run db:up
```

### 2. Configure & Run Backend API
```powershell
cd backend
Copy-Item .env.example .env
npm install
npx prisma db push
npm run prisma:seed
npm run dev
```
API listens at `http://localhost:4000/api` (`GET /api/health` checks PostgreSQL connectivity).

### 3. Run React Native (Expo) App
```powershell
cd mobile
Copy-Item .env.example .env
npm install
npm start
```
- Press **`a`** for Android Emulator (`http://10.0.2.2:4000/api`), **`w`** for Web, or scan the QR in **Expo Go** on your phone (set `EXPO_PUBLIC_API_URL` in `mobile/.env` to `http://<YOUR_PC_IP>:4000/api`).
- You can also tap the **DEMO MODE / LIVE API** pill on the Welcome screen to test every flow immediately offline without starting PostgreSQL!

## Seeded / Demo Accounts
The demo seed fills the admin dashboards with three gates, visitor check-ins and exits, three events, pending/approved/rejected registrations, participant scans, notifications, and support tickets. Running the seed again updates the stable demo records without deleting other data.

| Role | Credentials |
| --- | --- |
| Main Admin | `IDY-DEMO01` / `Demo@1234` |
| Gate Sub-Admin (Gate 1) | `gate1demo` / `Gate@1234` |
| Gate Sub-Admin (Gate 2) | `gate2demo` / `Gate2@1234` |
| VIP Gate Sub-Admin | `vipdemo` / `Vip@1234` |
| Event Admin (Ubuntu Fest) | `eventubuntu` / `Event@1234` |
| Event Admin (IDYEE Tech Summit) | `eventtech` / `Tech@1234` |
| Event Admin (Alumni Meetup) | `eventalumni` / `Alumni@1234` |
| Individual (Visitor/Student) | `Rahul Sharma` / `9876543210` |
| Event Codes | `UBUNTU26`, `TECHSUMMIT26`, `ALUMNI26` |

## Play Store Build
See [PLAY_STORE_CHECKLIST.md](PLAY_STORE_CHECKLIST.md) for EAS `.aab` build steps, PostgreSQL deployment, Data Safety disclosures, and [PRIVACY_POLICY.md](PRIVACY_POLICY.md).
