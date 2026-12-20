/**
 * autoSeed.ts
 * Runs the full seed only when the database has no communities.
 * Called once at server startup — safe to run on every deploy.
 */
import { PrismaClient, Role, VisibilityScope, ReferralStatus, ConnectionStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { EIGHT_COMMUNITIES, BUSINESS_CATEGORIES, TRUST_BADGES } from '@nexora/shared';

const prisma = new PrismaClient();

const FIRST_NAMES = [
  'Aarav','Priya','Rohan','Meera','Vikram','Ananya','Siddharth','Kavya',
  'Karan','Neha','Arjun','Divya','Nikhil','Pooja','Aditya','Sneha',
  'Rahul','Tanvi','Manish','Ritu','Harsh','Ishita','Saurabh','Nandini',
  'Dev','Shruti','Pranav','Aishwarya','Gaurav','Kriti','Varun','Swati',
];
const LAST_NAMES = [
  'Mehta','Sharma','Patel','Nair','Desai','Kapoor','Iyer','Joshi',
  'Kulkarni','Gupta','Reddy','Bhatt','Malhotra','Shah','Verma','Rao',
];
const CITIES = ['Mumbai','Bengaluru','Pune','Ahmedabad','Delhi NCR','Hyderabad'];
const BIZ_SUFFIXES = ['Systems','PrintWorks','Studio','Legal LLP','Logistics','Digital','Capital','BuildCorp'];
const SERVICES_BY_CATEGORY: Record<string, string[]> = {
  'IT & Software':              ['Cloud ERP','Custom Mobile Apps','Cybersecurity Audit'],
  'Printing & Packaging':       ['Offset Commercial Print','Luxury Rigid Boxes','Eco Packaging'],
  'Architecture & Interiors':   ['Commercial Interiors','Turnkey Office Design','Green Architecture'],
  'Legal & Compliance':         ['Corporate Contracts','IP & Trademarks','M&A Advisory'],
  'Logistics & Supply Chain':   ['Cold-Chain Freight','Pan-India Warehousing','Customs Clearance'],
  'Marketing & Branding':       ['B2B Demand Gen','Brand Identity','Performance Media'],
  'Finance & Advisory':         ['Working Capital Structuring','Virtual CFO','Tax Strategy'],
  'Construction & Real Estate': ['Industrial Sheds','Commercial Leasing','MEP Contracting'],
};

export async function autoSeedIfEmpty(): Promise<void> {
  try {
    const count = await prisma.community.count();
    if (count > 0) {
      console.log(`[NEXORA] DB ready — ${count} communities found, skipping seed.`);
      return;
    }

    console.log('[NEXORA] Empty DB detected — seeding 8 communities + 32 members...');
    const passwordHash = await bcrypt.hash('Nexora@2026', 10);

    // ── 1. Communities & Chapters ──────────────────────────
    const communities: Array<{ id: string; slug: string; name: string; shortName: string }> = [];
    const chaptersByCommunity: Record<string, Array<{ id: string; name: string; city: string }>> = {};

    for (let i = 0; i < EIGHT_COMMUNITIES.length; i++) {
      const meta = EIGHT_COMMUNITIES[i];
      const community = await prisma.community.create({
        data: {
          slug: meta.slug,
          name: meta.shortName,
          description: `${meta.name} — ${meta.tagline}`,
          logoUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(meta.shortName)}&background=111111&color=F7F6F2&bold=true`,
          rulesJson: {
            fullName: meta.name, tagline: meta.tagline, cadence: meta.cadence,
            exclusivity: meta.exclusivity, annualFeeInr: meta.annualFeeInr,
            allowCrossCommunityReferrals: true, accentColor: meta.accentColor,
          },
        },
      });
      communities.push({ id: community.id, slug: community.slug, name: community.name, shortName: meta.shortName });

      const cityA = CITIES[i % CITIES.length];
      const cityB = CITIES[(i + 2) % CITIES.length];
      const ch1 = await prisma.chapter.create({ data: { communityId: community.id, name: `${meta.shortName} ${cityA} Central`, city: cityA, meetingDay: i % 2 === 0 ? 'Tuesday 7:30 AM' : 'Thursday 8:00 AM' } });
      const ch2 = await prisma.chapter.create({ data: { communityId: community.id, name: `${meta.shortName} ${cityB} Titans`, city: cityB, meetingDay: i % 2 === 0 ? 'Friday 8:00 AM' : 'Wednesday 7:45 AM' } });
      chaptersByCommunity[community.id] = [ch1, ch2];
    }

    // ── 2. Members ─────────────────────────────────────────
    const members: Array<{ id: string; userId: string; fullName: string; businessName: string; category: string; city: string; chapterId: string; communityId: string; communityName: string }> = [];
    let counter = 0;

    for (let cIdx = 0; cIdx < communities.length; cIdx++) {
      const comm = communities[cIdx];
      const chapters = chaptersByCommunity[comm.id];

      for (let mIdx = 0; mIdx < 4; mIdx++) {
        const idx = counter++;
        const firstName = FIRST_NAMES[idx % FIRST_NAMES.length];
        const lastName  = LAST_NAMES[(idx + cIdx) % LAST_NAMES.length];
        const fullName  = `${firstName} ${lastName}`;
        const category  = BUSINESS_CATEGORIES[(idx + mIdx) % BUSINESS_CATEGORIES.length];
        const businessName = `${lastName} ${BIZ_SUFFIXES[(idx + mIdx) % BIZ_SUFFIXES.length]}`;
        const chapter   = chapters[mIdx % chapters.length];
        const phone     = `+9198765${String(10000 + idx).slice(0, 5)}`;
        const email     = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${idx}@nexora-biz.in`;

        let role: Role = Role.MEMBER;
        if (cIdx === 0 && mIdx === 0) role = Role.SUPER_ADMIN;
        else if (mIdx === 0)          role = Role.COMMUNITY_ADMIN;
        else if (mIdx === 1)          role = Role.CHAPTER_HEAD;

        const phoneScope = mIdx === 0 ? VisibilityScope.ALL_COMMUNITIES : mIdx === 1 ? VisibilityScope.HOME_COMMUNITY : mIdx === 2 ? VisibilityScope.HOME_CHAPTER : VisibilityScope.ALL_COMMUNITIES;
        const emailScope = mIdx === 2 ? VisibilityScope.HOME_COMMUNITY : VisibilityScope.ALL_COMMUNITIES;

        const user = await prisma.user.create({ data: { phone, email, passwordHash, role, isVerified: true } });

        const badges: string[] = [TRUST_BADGES[2]];
        if (mIdx % 2 === 0) badges.push(TRUST_BADGES[0]);
        if (cIdx % 2 === 0) badges.push(TRUST_BADGES[1]);
        if (mIdx === 0)     badges.push(TRUST_BADGES[3]);

        const profile = await prisma.memberProfile.create({
          data: {
            userId: user.id, chapterId: chapter.id, fullName, businessName, category,
            city: chapter.city,
            services: SERVICES_BY_CATEGORY[category] || ['B2B Consulting', 'Enterprise Delivery'],
            bio: `Founder at ${businessName} (${comm.name}). Focused on high-trust B2B collaborations across all 8 NEXORA communities.`,
            avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=EFECE6&color=111111&bold=true`,
            phoneVisibleScope: phoneScope, emailVisibleScope: emailScope, trustBadges: badges,
          },
        });

        members.push({ id: profile.id, userId: user.id, fullName, businessName, category, city: chapter.city, chapterId: chapter.id, communityId: comm.id, communityName: comm.name });

        if (mIdx === 0 || idx === 0) {
          await prisma.membership.create({ data: { memberId: profile.id, planName: `${comm.name} + Cross-Bridge Pro`, tier: 'CROSS_BRIDGE_PRO', status: 'ACTIVE', amountInr: 28000, renewalAt: new Date(Date.now() + 180 * 24 * 3600 * 1000) } });
          await prisma.invoice.create({ data: { memberId: profile.id, invoiceNumber: `INV-NX-2026-${100 + idx}`, description: `Annual Membership (${comm.name} + 8-Community Bridge)`, amountInr: 28000, status: 'PAID' } });
        }
      }
    }

    const demo = members[0];

    // ── 3. Connections ─────────────────────────────────────
    for (let i = 1; i <= 6; i++) {
      const target = members[i * 4];
      if (!target) continue;
      await prisma.connection.create({ data: { requesterId: demo.id, addresseeId: target.id, status: i <= 4 ? ConnectionStatus.CONNECTED : ConnectionStatus.REQUESTED } });
    }
    await prisma.favouriteMember.create({ data: { ownerId: demo.id, targetId: members[4].id } });
    await prisma.favouriteMember.create({ data: { ownerId: demo.id, targetId: members[8].id } });

    // ── 4. Power Teams ─────────────────────────────────────
    const pt1 = await prisma.powerTeam.create({ data: { name: 'Commercial Build & Workplace Turnkey', description: 'Cross-community architecture, interiors, construction & legal alliance.', industry: 'Real Estate & Architecture', isCrossCommunity: true } });
    const pt2 = await prisma.powerTeam.create({ data: { name: 'D2C & B2B Growth Engine', description: 'IT, Packaging, Branding & Cold-Chain Logistics partners across BNI, UBN, VBN, and GSC.', industry: 'Commerce & Digital Growth', isCrossCommunity: true } });
    for (const m of [members[0], members[4], members[10], members[14]]) await prisma.powerTeamMember.create({ data: { powerTeamId: pt1.id, memberId: m.id, roleInTeam: m.category } });
    for (const m of [members[1], members[8], members[17], members[28]]) await prisma.powerTeamMember.create({ data: { powerTeamId: pt2.id, memberId: m.id, roleInTeam: m.category } });

    // ── 5. 1-to-1 Meeting ──────────────────────────────────
    await prisma.oneToOneMeeting.create({ data: { requesterId: demo.id, inviteeId: members[4].id, scheduledAt: new Date(Date.now() + 2 * 86400000), mode: 'COFFEE', location: 'Blue Tokai, BKC Mumbai', agenda: 'Cross-community referrals for SaaS & packaging accounts.', status: 'CONFIRMED' } });

    // ── 6. Referrals ───────────────────────────────────────
    const refSeeds = [
      { from: members[0], to: members[4],  name: 'Apex Retail Pvt Ltd',   contact: '+91 98201 11223', notes: 'Needs luxury rigid boxes for 15,000 festive hampers.', urgency: 'HIGH',   status: ReferralStatus.CONVERTED,    tyfcb: 485000 },
      { from: members[8], to: members[0],  name: 'Zenith Logistics Group', contact: '+91 98450 33445', notes: 'Looking for custom fleet tracking ERP integration.',   urgency: 'URGENT', status: ReferralStatus.CONVERTED,    tyfcb: 920000 },
      { from: members[0], to: members[12], name: 'Kora Hospitality',       contact: '+91 98112 77889', notes: 'Trademark filing + vendor contract overhaul.',         urgency: 'NORMAL', status: ReferralStatus.IN_PROGRESS,  tyfcb: null   },
      { from: members[16],to: members[0],  name: 'Veda MedTech',           contact: '+91 99001 44556', notes: 'Cloud migration + compliance portal.',                 urgency: 'HIGH',   status: ReferralStatus.ACCEPTED,     tyfcb: null   },
      { from: members[0], to: members[1],  name: 'Nova FinServ',           contact: '+91 98204 55110', notes: 'Intra-community lead for brand print collateral.',     urgency: 'LOW',    status: ReferralStatus.PENDING,      tyfcb: null   },
    ];
    for (const r of refSeeds) {
      const ref = await prisma.referral.create({ data: { fromMemberId: r.from.id, toMemberId: r.to.id, sourceCommunityId: r.from.communityId, targetCommunityId: r.to.communityId, prospectName: r.name, prospectContact: r.contact, notes: r.notes, urgency: r.urgency, status: r.status, tyfcbAmount: r.tyfcb } });
      await prisma.referralStatusHistory.create({ data: { referralId: ref.id, fromStatus: null, toStatus: r.status, note: 'Initial seeded state', changedBy: r.from.fullName } });
    }

    // ── 7. Events ──────────────────────────────────────────
    const now = Date.now();
    const ev1 = await prisma.event.create({ data: { title: 'NEXORA 8-Communities Annual Synergy Summit 2026', description: 'Flagship cross-community conclave.', location: 'Jio World Convention Centre, BKC, Mumbai', startAt: new Date(now + 5 * 86400000), endAt: new Date(now + 5 * 86400000 + 8 * 3600000), isJointEvent: true, participatingCommunityIds: communities.map(c => c.id) } });
    await prisma.event.create({ data: { title: 'Cross-Community Manufacturing & Tech Expo', description: 'Co-hosted by UBN, PBN, V2VBN & GSC.', location: 'BIEC Convention Hall, Bengaluru', startAt: new Date(now + 12 * 86400000), endAt: new Date(now + 12 * 86400000 + 6 * 3600000), isJointEvent: true, participatingCommunityIds: [communities[2].id, communities[5].id, communities[6].id, communities[7].id] } });
    await prisma.event.create({ data: { title: 'BNI Mumbai Central — Weekly Chapter Breakfast', description: 'Weekly structured chapter meeting.', location: 'Taj Lands End, Bandra, Mumbai', startAt: new Date(now + 2 * 86400000), endAt: new Date(now + 2 * 86400000 + 2 * 3600000), isJointEvent: false, participatingCommunityIds: [communities[0].id] } });
    await prisma.eventRsvp.create({ data: { eventId: ev1.id, memberId: demo.id, status: 'GOING', ticketCode: 'NX-SUMMIT-001' } });
    await prisma.visitorPass.create({ data: { eventId: ev1.id, invitedById: demo.id, visitorName: 'Rakesh Malhotra', visitorPhone: '+919820012345', visitorEmail: 'rakesh@malhotraindustries.in', visitorBusiness: 'Malhotra Precision Tools', qrToken: 'NX-VISITOR-DEMO-001' } });

    // ── 8. Feed Posts ──────────────────────────────────────
    const fp1 = await prisma.feedPost.create({ data: { authorId: demo.id, imageUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=900', caption: 'Closed ₹9.2L cross-community ERP deal via a warm referral from UBN Bengaluru! True Givers Gain in action.', hashtags: ['#CrossCommunity','#TYFCB','#BNI','#UBN'], likes: 42 } });
    await prisma.feedComment.create({ data: { postId: fp1.id, memberId: members[8].id, content: 'Incredible milestone! Excited to collaborate at the Joint Summit.' } });

    // ── 9. Marketplace ─────────────────────────────────────
    await prisma.marketplaceListing.createMany({ data: [
      { authorId: members[4].id, type: 'PRODUCT',     title: 'Custom Foil-Stamped Festive Corporate Packaging (MOQ 500)', description: 'FSC-certified rigid boxes with magnetic closure.', category: 'Printing & Packaging',       budget: '₹280 – ₹650 / unit' },
      { authorId: demo.id,        type: 'SERVICE',     title: 'Zero-Downtime Cloud & ERP Modernization Sprint',           description: '4-week discovery and implementation package for SME manufacturers.',  category: 'IT & Software',               budget: '₹3.5L fixed scope' },
      { authorId: members[20].id, type: 'REQUIREMENT', title: 'RFQ: Need Turnkey Interior Contractor for 12,000 sq ft Tech Hub', description: 'Looking for Architecture + MEP + Furniture partners in Bengaluru.', category: 'Architecture & Interiors', budget: '₹1.8 Cr – ₹2.2 Cr' },
    ]});

    // ── 10. Messaging & Announcements ──────────────────────
    const convo = await prisma.conversation.create({ data: { kind: 'DIRECT', title: members[4].fullName, participantAId: demo.id, participantBId: members[4].id } });
    await prisma.message.createMany({ data: [
      { conversationId: convo.id, senderId: members[4].id, content: 'Hi! Thanks for connecting on NEXORA. Loved the Apex Retail referral.' },
      { conversationId: convo.id, senderId: demo.id,        content: 'Pleasure! Let\'s catch up before the 8-Community Summit.' },
    ]});
    await prisma.conversation.create({ data: { kind: 'IDEA_ROOM', title: 'Cross-Community Export & D2C Alliance', communityId: null } });
    await prisma.announcement.createMany({ data: [
      { communityId: null, title: 'Joint 8-Community Summit Registration Now Open', body: 'All verified members can now generate up to 3 Visitor QR Passes.', authorName: 'NEXORA Central Council', pinned: true },
      { communityId: communities[0].id, title: 'BNI Mumbai Central — Category Spotlights Open', body: 'Submit your 8-minute feature presentation deck before Friday 5 PM.', authorName: 'Chapter Leadership Team', pinned: false },
    ]});

    // ── 11. Idea Wall ──────────────────────────────────────
    const idea = await prisma.ideaPost.create({ data: { authorId: members[12].id, title: 'Shared SME Export Legal & Compliance Desk across all 8 Communities', summary: 'Bundle GST, customs, and IP compliance retainers for manufacturing members.', topic: 'Cross-Community Partnership', seeking: 'Logistics & Finance Partners' } });
    await prisma.ideaReply.create({ data: { ideaId: idea.id, authorId: demo.id, content: 'We can contribute an automated document-workflow portal for participating members!' } });

    // ── 12. Blogs & Tips ──────────────────────────────────
    await prisma.blogPost.createMany({ data: [
      { title: 'The Cross-Community Multiplier: Why 8 Networks Beat 1 Silo', category: 'Cross-Networking', authorName: 'NEXORA Editorial', readMinutes: 5, excerpt: 'How structured trust from your home chapter unlocks exponential deal flow.', content: 'Business owners often hit a referral ceiling inside a single 40-member chapter. NEXORA bridges all 8 communities while preserving seat exclusivity...', coverUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800' },
      { title: 'Structuring High-Converting 1-to-1 Coffee Meetings', category: 'Referral Strategy', authorName: 'Priya Sharma', readMinutes: 4, excerpt: 'Use the GAINS framework before every 1-to-1 so both members leave with actionable referral triggers.', content: 'Great 1-to-1s are never random catch-ups. Share your ideal client profile, recent wins, and two specific introductions you can offer right now...', coverUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800' },
    ]});
    await prisma.networkingTip.createMany({ data: [
      { title: 'The 30-Second High-Contrast Pitch Formula', category: '30-Sec Pitch', durationSec: 30, summary: 'Hook with a concrete client pain, state your specific solution, and finish with a single referral ask.', steps: ['0–8s: Name + Business + One client problem you solve.','8–22s: Proof metric.','22–30s: Specific referral ask.'] },
      { title: '60-Second Cross-Community Spotlight', category: '60-Sec Pitch', durationSec: 60, summary: 'Adapted for joint summits where listeners do not know your chapter terminology.', steps: ['Lead with your Home Community credibility.','Explain one non-competing Power Team synergy.','Offer a low-friction audit for cross-community partners.'] },
    ]});

    // ── 13. Gallery ───────────────────────────────────────
    await prisma.galleryAlbum.create({ data: { title: 'NEXORA Kickoff Conclave — Mumbai', community: 'All 8 Communities', eventDate: 'November 2026', coverUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=900', mediaItems: [{ id: 'm1', type: 'photo', url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200', caption: 'Keynote opening with all 8 Community Heads on stage.' }] } });

    // ── 14. Member Experiences ────────────────────────────
    await prisma.memberExperience.create({ data: { memberId: members[4].id, headline: '₹14.5L in Cross-Community Packaging Orders in 90 Days', story: 'Joining NEXORA connected my Business Positive chapter with D2C founders in BNI and V2VBN.', dealValue: '₹14,50,000', partnerCommunity: 'BNI & V2VBN', rating: 5 } });

    // ── 15. Jobs ──────────────────────────────────────────
    await prisma.jobPosting.createMany({ data: [
      { companyName: demo.businessName,       community: 'BNI',              title: 'Senior Full-Stack TypeScript Engineer',  location: 'Mumbai (Hybrid)',  jobType: 'Full-Time', description: 'Build enterprise B2B SaaS workflows for NEXORA member clients.' },
      { companyName: members[4].businessName,  community: 'Business Positive', title: 'Key Account Manager — Enterprise Packaging', location: 'Bengaluru', jobType: 'Full-Time', description: 'Manage D2C and FMCG packaging accounts.' },
      { companyName: members[24].businessName, community: 'PBN',              title: 'Supply Chain Operations Analyst',       location: 'Pune',            jobType: 'Full-Time', description: 'Optimize cold-chain routing and warehouse SLA reporting.' },
    ]});

    // ── 16. Mentorship ────────────────────────────────────
    await prisma.mentorshipRequest.create({ data: { mentorId: members[4].id, menteeId: demo.id, topic: 'Scaling B2B Enterprise Distribution', message: 'Would love 2 monthly sessions on manufacturing channel partnerships.', status: 'ACCEPTED' } });

    // ── 17. Notifications ─────────────────────────────────
    await prisma.notification.createMany({ data: [
      { userId: demo.userId, title: 'New Cross-Community Referral Received', body: `${members[8].fullName} sent you a referral for Zenith Logistics Group.`, kind: 'REFERRAL' },
      { userId: demo.userId, title: '1-to-1 Meeting Confirmed', body: `Your coffee meeting with ${members[4].fullName} at Blue Tokai BKC is confirmed.`, kind: 'MEETING' },
    ]});

    console.log('[NEXORA] ✅ Seed complete — 8 communities, 32 members, full sample data loaded.');
  } catch (err) {
    console.error('[NEXORA] ❌ Auto-seed failed:', err);
  } finally {
    await prisma.$disconnect();
  }
}
