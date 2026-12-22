<div align="center">

<img src="apps/mobile/assets/icon.png" width="120" height="120" style="border-radius: 24px" />

# NEXORA

### 8 Business Communities. One Platform.

[![License: MIT](https://img.shields.io/badge/License-MIT-7C4DFF.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-26.x-00C853.svg)](https://nodejs.org)
[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2058-7C4DFF.svg)](https://expo.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-2196F3.svg)](https://typescriptlang.org)
[![Prisma](https://img.shields.io/badge/Prisma-6.x-1A1A2E.svg)](https://prisma.io)
[![Live API](https://img.shields.io/badge/API-Live%20on%20Render-00C853.svg)](https://nexora-api-gp9f.onrender.com/api/health)

**NEXORA** is a full-stack B2B professional networking platform that bridges 8 independent Indian business networking communities — BNI, Business Positive, UBN, JBN, VBN, V2VBN, PBN, and GSC — under a single mobile application.

[🌐 Live API](https://nexora-api-gp9f.onrender.com/api/health) · [📱 Download APK](#apk-download) · [📖 API Docs](https://nexora-api-gp9f.onrender.com/api/docs)

</div>

---

## 📸 Screenshots

| Home Dashboard | Referrals & TYFCB | Events | Profile |
|:-:|:-:|:-:|:-:|
| Community strip, KPIs, upcoming events | Give referrals across 8 communities | RSVP, QR visitor passes | Digital business card with QR |

---

## ✨ Features

### 🤝 Cross-Community Networking
- Browse **32+ verified members** across all 8 communities
- Send **connection requests** with real-time Socket.IO notifications
- Schedule **1-to-1 meetings** (Coffee / Video / Office)
- Build **cross-community Power Teams** for joint project bids

### 📊 Referrals & TYFCB
- Give referrals **within or across** any of the 8 communities
- Track every stage: `Pending → Accepted → Contacted → In Progress → Converted`
- Log **TYFCB** (Thank You For Closed Business) deal values in ₹
- **Analytics dashboard** with leaderboard, conversion rate, and community breakdown

### 📅 Events
- RSVP to **joint multi-community events** and chapter meetings
- Generate **Visitor QR Passes** — scan on arrival for contactless check-in
- Event attendance logging (QR / Manual)

### 💬 Real-Time Messaging
- **Direct chats** between members (Socket.IO powered)
- **Community chapter rooms** and **Idea & Collaboration rooms**
- **Pinned announcements** from community admins

### 🛒 B2B Marketplace
- Post **Products**, **Services**, or **RFQs** (Request for Quotation)
- Filter by type, category, and keyword
- View supplier profile and start a direct chat

### 💡 Idea Wall
- Post cross-community collaboration ideas
- Reply threads for open discussion

### 👤 Profile & Digital Card
- **Digital Business Card** with QR code (deep-link: `nexora://connect/{id}`)
- Field-level **privacy controls**: Phone & Email visibility per scope
  - `HOME_CHAPTER` · `HOME_COMMUNITY` · `ALL_COMMUNITIES`
- Trust badges: Top Connector · Cross-Community Bridge · Verified Business · Givers Gain

### 📰 Content Hub
- **Blog & Insights** — 8 editorial articles on cross-community strategy
- **Networking Tips** — 10 actionable guides with images
- **Gallery** — Chapter and joint summit albums
- **Member Experiences** — Testimonials and deal spotlights
- **Careers** — Shared 8-community job board

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| **Mobile** | React Native · Expo SDK 58 · expo-router (file-based) |
| **Language** | TypeScript 5.x (full-stack) |
| **Backend** | Node.js 26 · Express 4 |
| **Database** | PostgreSQL (production) · SQLite (development) |
| **ORM** | Prisma 6 |
| **Auth** | JWT (Access + Refresh tokens) · OTP verification |
| **Real-time** | Socket.IO 4 |
| **State (mobile)** | React Context API |
| **HTTP Client** | Custom `apiRequest` wrapper (fetch + auto token refresh) |
| **Build** | Expo EAS Build |
| **Hosting** | Render (API) · Expo (mobile) |

---

## 🗂️ Project Structure

```
nexora/
├── apps/
│   ├── api/                    # Express + Prisma backend
│   │   ├── src/
│   │   │   ├── routes/         # 9 route modules
│   │   │   ├── middleware/     # auth, requireRole, requireProfile
│   │   │   ├── lib/            # prisma, socket, autoSeed
│   │   │   ├── utils/          # jwt, visibility, json, params
│   │   │   └── config/         # env.ts
│   │   └── prisma/
│   │       ├── schema.prisma   # 32 models, 4 enums
│   │       └── seed.ts         # Full demo data seed
│   │
│   └── mobile/                 # React Native Expo app
│       ├── app/
│       │   ├── (auth)/         # Splash, Onboarding, Login, Register, OTP, Profile Setup
│       │   ├── (tabs)/         # Home, Network, Referrals, Events, Profile
│       │   ├── (drawer)/       # About, Blog, Careers, Gallery, Tips...
│       │   └── linked/         # Messaging, Marketplace, Idea Wall, Member/[id], Community/[slug]
│       └── src/
│           ├── components/     # UI.tsx, DrawerOverlay, QuickActionModal, CommunityLogos
│           ├── context/        # AuthContext
│           ├── services/       # api.ts (HTTP client)
│           └── theme/          # tokens.ts (colors, spacing, radii)
│
└── packages/
    └── shared/                 # Shared types, constants, DTOs
        └── src/index.ts        # EIGHT_COMMUNITIES, NEXORA_COLORS, enums, DTOs
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- npm or pnpm
- Expo Go app (for mobile testing)

### 1. Clone the repository

```bash
git clone https://github.com/gajeramokshang-droid/nexora.git
cd nexora
```

### 2. Install dependencies

```bash
# Root monorepo packages
npm install

# API dependencies
cd apps/api && npm install

# Mobile dependencies
cd ../mobile && npm install
```

### 3. Configure environment

Copy and update the `.env` file at the repo root:

```bash
cp .env.example .env
```

```env
# Database
DATABASE_URL="file:./dev.db"       # SQLite for local dev

# JWT
JWT_ACCESS_SECRET="your-access-secret"
JWT_REFRESH_SECRET="your-refresh-secret"

# Mobile (use your laptop's LAN IP for physical device testing)
EXPO_PUBLIC_API_URL="http://localhost:4000/api"
EXPO_PUBLIC_SOCKET_URL="http://localhost:4000"
```

### 4. Set up the database

```bash
cd apps/api

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed with 8 communities + 32 members + full demo data
npm run prisma:seed
```

### 5. Start the API

```bash
cd apps/api
npm run dev
# → NEXORA API running at http://localhost:4000/api
# → Swagger docs at http://localhost:4000/api/docs
```

### 6. Start the mobile app

```bash
cd apps/mobile
npx expo start
```

Scan the QR code with **Expo Go** on your phone (must be on same WiFi as laptop).

---

## 📡 API Reference

**Base URL:** `https://nexora-api-gp9f.onrender.com/api`

| Module | Endpoints |
|---|---|
| **Auth** | `POST /auth/register` · `/login` · `/verify-otp` · `/refresh` · `/profile-setup` · `GET /auth/me` |
| **Communities** | `GET /communities` · `/:slug` · `/:id/chapters` · `PATCH /:id/rules` |
| **Members** | `GET /members` · `/:id` · `PATCH /members/me` · `POST /:id/favourite` |
| **Connections** | `GET /connections` · `POST /connections/request` · `PATCH /:id/respond` |
| **Meetings** | `GET /meetings/one-to-one` · `POST /meetings/one-to-one` |
| **Power Teams** | `GET /power-teams` · `POST /power-teams/:id/join` |
| **Referrals** | `POST /referrals` · `GET /referrals` · `PATCH /:id/status` · `GET /analytics` |
| **Events** | `GET /events` · `POST /events` · `POST /:id/rsvp` · `/:id/visitor-pass` · `/:id/check-in` |
| **Marketplace** | `GET /marketplace` · `POST /marketplace` · `GET /:id` |
| **Messaging** | `GET /conversations` · `POST /conversations/direct` · `GET /:id/messages` · `POST /:id/messages` |
| **Content** | `GET /dashboard/home` · `/feeds` · `/gallery` · `/blogs` · `/networking-tips` · `/careers` |
| **Health** | `GET /api/health` |

> **Full interactive docs:** [https://nexora-api-gp9f.onrender.com/api/docs](https://nexora-api-gp9f.onrender.com/api/docs)

---

## 🗄️ Database Schema

**32 models** across 6 domains:

```
Identity & Auth    → User, MemberProfile, Community, Chapter, OtpCode, RefreshToken
Social             → Connection, FavouriteMember, OneToOneMeeting, PowerTeam, PowerTeamMember
Referrals          → Referral, ReferralStatusHistory
Events             → Event, EventRsvp, VisitorPass, AttendanceLog
Feed & Content     → FeedPost, FeedLike, FeedBookmark, FeedComment, MarketplaceListing
Messaging          → Conversation, Message, Announcement, IdeaPost, IdeaReply
CMS                → GalleryAlbum, BlogPost, NetworkingTip, MemberExperience
Commerce           → JobPosting, JobApplication, Membership, Invoice, MentorshipRequest, Notification
```

---

## 🔐 Authentication

NEXORA uses a **dual-flow auth system**:

**OTP Flow** (default)
```
Register with phone → OTP sent → Verify → Set up profile → Access app
```

**Password Flow** (optional)
```
Login with phone/email + password → Direct access
```

**Token system:**
- Access token: `4h` expiry
- Refresh token: `7d` expiry with rotation
- Auto-refresh on `401` responses in the mobile app

**Roles:** `SUPER_ADMIN` → `COMMUNITY_ADMIN` → `CHAPTER_HEAD` → `MEMBER` → `VISITOR`

---

## 🌐 Real-Time (Socket.IO)

| Event | Direction | Trigger |
|---|---|---|
| `notification:new` | Server → Client | Connection request / New referral |
| `referral:new` | Server → Client | Referral received |
| `chat:message` | Server → Client | New message in conversation |
| `join:chat` | Client → Server | Open a conversation |
| `leave:chat` | Client → Server | Close a conversation |

---

## 🏘️ The 8 Communities

| Community | Full Name | Cadence | Exclusivity |
|---|---|---|---|
| **BNI** | Business Network International | Weekly Breakfast | Single-seat per category |
| **BP** | Business Positive Global | Bi-weekly Morning | Two seats per broad category |
| **UBN** | Universal Business Network | Weekly Roundtable | Single-seat per chapter |
| **JBN** | JITO Business Network | Bi-weekly Forum | Open collaborative seats |
| **VBN** | Vaishnav Business Network | Weekly Meetup | Single-seat per niche |
| **V2VBN** | V2V Business Network | Bi-weekly Deal Desk | Category-balanced chapters |
| **PBN** | Patel Business Network | Weekly Chapter Meet | Single-seat per sub-vertical |
| **GSC** | Global Solutions Council | Monthly Summit + Weekly Pods | Curated executive membership |

---

## 📱 APK Download

Build your own APK using Expo EAS:

```bash
cd apps/mobile

# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Build APK (Android)
eas build --platform android --profile preview
```

The APK connects to the live Render API automatically.

**Default seed credentials** (for testing):
```
Phone:    +919876510000
Password: Nexora@2026
Role:     SUPER_ADMIN
```

---

## 🔧 Environment Variables

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | Prisma database URL | `file:./dev.db` |
| `PORT` | API server port | `4000` |
| `JWT_ACCESS_SECRET` | JWT access token secret | — |
| `JWT_REFRESH_SECRET` | JWT refresh token secret | — |
| `JWT_ACCESS_EXPIRES_IN` | Access token TTL | `4h` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token TTL | `7d` |
| `OTP_TTL_SECONDS` | OTP validity window | `300` |
| `CORS_ORIGIN` | Allowed CORS origins | `*` |
| `EXPO_PUBLIC_API_URL` | Mobile API base URL | `http://localhost:4000/api` |
| `EXPO_PUBLIC_SOCKET_URL` | Mobile Socket.IO URL | `http://localhost:4000` |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to the branch: `git push origin feat/your-feature`
5. Open a Pull Request

---

## 👨‍💻 Author

**Mokshang Gajera**

[![GitHub](https://img.shields.io/badge/GitHub-gajeramokshang--droid-1A1A2E?logo=github)](https://github.com/gajeramokshang-droid)

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ❤️ for the 8-community B2B networking ecosystem**

*NEXORA — Independent Identity + Open Cross-Community Bridge*

</div>
