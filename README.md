# NEXORA — 8-Communities Cross-Networking Platform

Full-stack TypeScript monorepo uniting **BNI**, **Business Positive**, **UBN**, **JBN**, **VBN**, **V2VBN**, **PBN**, and **GSC** with field-level privacy enforcement, cross-community referrals & TYFCB, joint events & QR check-in, Power Teams, Marketplace RFQs, real-time Socket.io messaging, and 9 drawer modules.

## Workspace Layout
- `packages/shared` — Shared TypeScript interfaces, enums (`Role`, `VisibilityScope`, `ReferralStatus`), 8-community metadata, and NEXORA obsidian/cream design tokens.
- `apps/api` — Node.js + Express + TypeScript + Prisma (PostgreSQL) + Socket.io + OpenAPI/Swagger (`/api/docs`).
- `apps/mobile` — React Native / Expo Router (TypeScript) mobile app with Auth Stack, 5+1 Bottom Tab Bar (`+` Quick Action Modal), Left-Side Hamburger Drawer, and Linked Modules.

## Quick Start
1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
2. Start PostgreSQL:
   ```bash
   docker compose up -d
   ```
3. Install dependencies & build shared types:
   ```bash
   npm install
   npm run build:shared
   ```
4. Generate Prisma client, run migrations, and seed all 8 communities:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   npm run prisma:seed
   ```
5. Start the API server & Expo mobile app:
   ```bash
   npm run dev:api
   npm run dev:mobile
   ```
6. Open API Docs: `http://localhost:4000/api/docs`
