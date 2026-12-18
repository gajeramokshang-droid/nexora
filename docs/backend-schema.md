# NEXORA — Backend API & Database Schema Specification

## 1. Roles & Permissions (RBAC)
- `SUPER_ADMIN`: Provisions communities, oversees platform health, manages global cross-community toggles.
- `COMMUNITY_ADMIN`: Manages a single community's branding, configurable rules (cadence, exclusivity, fees), approvals, and ROI reports.
- `CHAPTER_HEAD`: Manages a single chapter's meetings, attendance/substitutes, visitor passes, speaker slots, and announcements.
- `MEMBER`: Manages profile, privacy settings, connections, referrals, events, marketplace listings, feeds, chat, and career applications.
- `VISITOR`: Submits pre-meeting registration and uses QR guest pass for venue check-in.

## 2. Prisma / PostgreSQL Schema Blueprint (`apps/api/prisma/schema.prisma`)
```prisma
enum Role {
  SUPER_ADMIN
  COMMUNITY_ADMIN
  CHAPTER_HEAD
  MEMBER
  VISITOR
}

enum VisibilityScope {
  HOME_CHAPTER
  HOME_COMMUNITY
  ALL_COMMUNITIES
}

enum ReferralStatus {
  PENDING
  ACCEPTED
  CONTACTED
  IN_PROGRESS
  CONVERTED
  NOT_CONVERTED
  REJECTED
}

model Community {
  id          String    @id @default(cuid())
  slug        String    @unique // bni, business-positive, ubn, jbn, vbn, v2vbn, pbn, gsc
  name        String
  description String?
  logoUrl     String?
  rulesJson   Json      // Configurable cadence, exclusivity, fees
  chapters    Chapter[]
  createdAt   DateTime  @default(now())
}

model Chapter {
  id          String          @id @default(cuid())
  communityId String
  community   Community       @relation(fields: [communityId], references: [id])
  name        String
  city        String
  meetingDay  String?
  members     MemberProfile[]
}

model User {
  id           String         @id @default(cuid())
  phone        String         @unique
  email        String?        @unique
  passwordHash String?
  role         Role           @default(MEMBER)
  isVerified   Boolean        @default(false)
  profile      MemberProfile?
  createdAt    DateTime       @default(now())
}

model MemberProfile {
  id                 String          @id @default(cuid())
  userId             String          @unique
  user               User            @relation(fields: [userId], references: [id])
  chapterId          String
  chapter            Chapter         @relation(fields: [chapterId], references: [id])
  fullName           String
  businessName       String
  category           String
  city               String
  services           String[]
  bio                String?
  avatarUrl          String?
  phoneVisibleScope  VisibilityScope @default(HOME_COMMUNITY)
  emailVisibleScope  VisibilityScope @default(HOME_COMMUNITY)
  trustBadges        String[]
}

model Referral {
  id                String         @id @default(cuid())
  fromMemberId      String
  toMemberId        String
  sourceCommunityId String
  targetCommunityId String
  prospectName      String
  prospectContact   String
  notes             String?
  urgency           String         @default("NORMAL")
  status            ReferralStatus @default(PENDING)
  tyfcbAmount       Float?
  createdAt         DateTime       @default(now())
  updatedAt         DateTime       @updatedAt
}

model Event {
  id                       String   @id @default(cuid())
  title                    String
  description              String?
  location                 String
  startAt                  DateTime
  endAt                    DateTime
  isJointEvent             Boolean  @default(false)
  participatingCommunityIds String[]
  createdAt                DateTime @default(now())
}

model FeedPost {
  id        String   @id @default(cuid())
  authorId  String
  imageUrl  String?
  caption   String
  hashtags  String[]
  likes     Int      @default(0)
  createdAt DateTime @default(now())
}

model MarketplaceListing {
  id          String   @id @default(cuid())
  authorId    String
  type        String   // PRODUCT | SERVICE | REQUIREMENT
  title       String
  description String
  category    String
  budget      String?
  createdAt   DateTime @default(now())
}

model JobPosting {
  id          String   @id @default(cuid())
  companyName String
  title       String
  location    String
  jobType     String
  description String
  createdAt   DateTime @default(now())
}
```
*(Agents should also add supporting relational tables: `Connection`, `OneToOneMeeting`, `PowerTeam`, `ReferralStatusHistory`, `EventRsvp`, `VisitorPass`, `AttendanceLog`, `Conversation`, `Message`, `Announcement`, `FeedLike`, `FeedComment`, `GalleryAlbum`, `BlogPost`, `NetworkingTip`, `MemberExperience`, `JobApplication`, `ContactInquiry`, `Membership`, `Invoice`, `MentorshipRequest`, and `Notification`.)*

## 3. Core REST & WebSocket API Endpoints
- **Auth:** `POST /auth/register`, `POST /auth/login`, `POST /auth/send-otp`, `POST /auth/verify-otp`, `POST /auth/refresh`
- **Communities & Chapters:** `GET /communities`, `GET /communities/:slug`, `GET /communities/:id/chapters`, `PATCH /communities/:id/rules` (Admin)
- **Members & Contacts:** `GET /members` (filters: `communityId`, `category`, `city`, `q`), `GET /members/:id`, `PATCH /members/me`, `GET /members/contacts/discover` (privacy-enforced)
- **Connections & 1-to-1s:** `POST /connections/request`, `PATCH /connections/:id/respond`, `GET /connections`, `POST /meetings/one-to-one`
- **Referrals & TYFCB:** `POST /referrals`, `GET /referrals?type=sent|received|cross`, `PATCH /referrals/:id/status`, `GET /referrals/analytics`
- **Events & Check-In:** `GET /events?jointOnly=true|false`, `POST /events`, `POST /events/:id/rsvp`, `POST /events/:id/visitor-pass`, `POST /events/:id/check-in`
- **Marketplace:** `GET /marketplace`, `POST /marketplace`, `GET /marketplace/:id`
- **Drawer Content:** `GET/POST /feeds`, `POST /feeds/:id/like`, `POST /feeds/:id/comment`, `GET /gallery`, `GET /blogs`, `GET /networking-tips`, `GET /member-experiences`, `POST /contact-us`, `GET /careers`, `POST /careers/:id/apply`
- **WebSockets (`Socket.io`):** Rooms for `chat:{conversationId}`, `community:{communityId}`, and `user:{userId}` for live messaging, feed updates, and notifications.

## 4. Seed Data Requirements (`prisma/seed.ts`)
- Seed all **8 communities**: `BNI`, `Business Positive`, `UBN`, `JBN`, `VBN`, `V2VBN`, `PBN`, `GSC`.
- Create 1–2 chapters and 3–5 sample members per community across diverse categories (IT, Printing, Architecture, Legal, Logistics, Marketing, Finance).
- Seed sample cross-community referrals, 2 joint multi-community events, feed posts, blogs, networking tips, gallery albums, testimonials, and job postings.