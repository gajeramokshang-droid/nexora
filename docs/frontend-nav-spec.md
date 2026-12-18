# NEXORA — Frontend Navigation & Screen Specification

## 1. Navigation Architecture

### A. Auth Stack (`app/(auth)/`)
1. `splash.tsx` — Branded obsidian/cream splash screen with token check.
2. `onboarding.tsx` — 3-slide intro explaining the 8-community cross-networking bridge.
3. `login.tsx` — Phone/email login with OTP trigger.
4. `register.tsx` — Create account + select Home Community (from the 8).
5. `otp.tsx` — 6-digit OTP verification screen.
6. `profile-setup.tsx` — Business name, category, services, city, and privacy visibility selector (`HOME_CHAPTER` | `HOME_COMMUNITY` | `ALL_COMMUNITIES`).

### B. Primary Bottom Tab Bar (`app/(tabs)/`)
1. **Home (`home.tsx`)**
   - Top header with hamburger menu (`≡`), NEXORA logo, notification bell.
   - Greeting + avatar, pill search bar.
   - **Network Passport Card** (verified member badge + joined communities).
   - **Featured Joint Summit Banner** (pill CTA `Explore Communities →`).
   - **KPI Stat Cards** (`Connections`, `Events`, `Referrals`, `Communities`) with soft mint growth badges.
   - **Our Networking Communities** horizontal strip showing all 8 (`BNI`, `Business Positive`, `UBN`, `JBN`, `VBN`, `V2VBN`, `PBN`, `GSC`) + `View All`.
   - **Upcoming Joint Events** card list with `Join Event` button.
   - **Recent Cross-Community Activity** feed preview.
2. **Network (`network.tsx`)**
   - Community Switcher (`All 8 Communities` or individual community).
   - Sub-tabs: `Members`, `Communities & Chapters`, `Connections`, `Power Teams`, `Chat`.
   - Advanced filter modal (Community, Category, City, Services).
   - Member & Business Profile screen, Digital Visiting Card + QR modal, 1-to-1 Meeting Request form.
3. **Center Quick Action (`+` Modal)**
   - Give Referral (Same or Cross-Community)
   - Create Feed Post (Photo/Caption/Hashtags)
   - Post Business Requirement (RFQ) / Idea
   - Invite Visitor (Generate QR Guest Pass)
4. **Referrals (`referrals.tsx`)**
   - Dashboard metrics + Intra- vs. Cross-Community filter.
   - Sub-tabs: `Sent`, `Received`, `History`, `Analytics (TYFCB)`.
   - Give Referral form (select recipient from any of the 8 communities, prospect details, urgency).
   - Status update actions: `PENDING`, `ACCEPTED`, `CONTACTED`, `IN_PROGRESS`, `CONVERTED`, `NOT_CONVERTED`, `REJECTED`.
   - TYFCB closed-business value modal when marked `CONVERTED`.
5. **Events (`events.tsx`)**
   - Meetings Calendar + Upcoming Chapter Meetings + Joint Multi-Community Events.
   - Event Details, RSVP/Registration confirmation, Visitor Invite Link generator, Attendance & QR Check-In scanner.
6. **Profile (`profile.tsx`)**
   - Member & Business Profile editor, Digital Visiting Card, Membership Plans & Invoice preview, Mentorship Directory & Requests, Personal ROI Analytics, Privacy Visibility Toggles, Logout.

### C. Left-Side Hamburger Drawer (`app/(drawer)/`)
Triggered by tapping the three-line menu icon (`≡`) in the top-left header:
1. **`about.tsx`** — Mission, vision, and overview of the 8-community collaborative ecosystem.
2. **`networking-tips.tsx`** — Curated pitch guides (30–60 sec), referral etiquette, cross-community collaboration tips.
3. **`blog.tsx`** — Categorized business articles, thought leadership posts, read time, bookmarks.
4. **`contact-discovery.tsx`** — Fast searchable contact directory across all 8 communities (strictly respecting each member's privacy visibility settings).
5. **`feeds.tsx`** — Instagram-style vertical photo/post feed for business wins, good sights, captions, hashtags, likes, comments, bookmarks, and shares.
6. **`gallery.tsx`** — Chapter and joint summit photo/video albums with full-screen lightbox viewer.
7. **`member-experience.tsx`** — Testimonials, success stories, cross-community deal spotlights, and reviews.
8. **`contact-us.tsx`** — Support inquiry form, office/chapter contact routing, and FAQ.
9. **`careers.tsx`** — Shared job board across NEXORA and member businesses across all 8 communities, with resume upload and application form.

### D. Additional Linked Screens
- **Marketplace:** Home, Product/Service Listing, Listing Details, Post Requirement (RFQ), Supplier/Partner Discovery.
- **Messaging:** Chat List, 1-to-1 Real-Time Chat, Group/Chapter Chat, Cross-Community Idea Rooms, Announcements.
- **Idea & Collaboration Wall:** Post business ideas or partnership requests for feedback across all 8 communities.

## 2. UX & State Requirements
- Every screen must handle **loading** (skeleton/spinner), **empty**, **validation error**, and **success feedback** states.
- All forms validate required fields client-side before calling the API.
- Contact fields (phone, email) render **only** when permitted by the target member's `visibilityScope` returned by the backend.