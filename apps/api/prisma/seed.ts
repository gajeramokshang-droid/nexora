import '../src/config/env';
import {
  PrismaClient,
  Role,
  VisibilityScope,
  ReferralStatus,
  ConnectionStatus,
} from '@prisma/client';
import bcrypt from 'bcryptjs';
import {
  EIGHT_COMMUNITIES,
  BUSINESS_CATEGORIES,
  TRUST_BADGES,
} from '@nexora/shared';

const prisma = new PrismaClient();

const FIRST_NAMES = [
  'Aarav', 'Priya', 'Rohan', 'Meera', 'Vikram', 'Ananya', 'Siddharth', 'Kavya',
  'Karan', 'Neha', 'Arjun', 'Divya', 'Nikhil', 'Pooja', 'Aditya', 'Sneha',
  'Rahul', 'Tanvi', 'Manish', 'Ritu', 'Harsh', 'Ishita', 'Saurabh', 'Nandini',
  'Dev', 'Shruti', 'Pranav', 'Aishwarya', 'Gaurav', 'Kriti', 'Varun', 'Swati',
];

const LAST_NAMES = [
  'Mehta', 'Sharma', 'Patel', 'Nair', 'Desai', 'Kapoor', 'Iyer', 'Joshi',
  'Kulkarni', 'Gupta', 'Reddy', 'Bhatt', 'Malhotra', 'Shah', 'Verma', 'Rao',
];

const CITIES = ['Mumbai', 'Bengaluru', 'Pune', 'Ahmedabad', 'Delhi NCR', 'Hyderabad'];

const BIZ_SUFFIXES = [
  'Systems', 'PrintWorks', 'Studio', 'Legal LLP', 'Logistics', 'Digital', 'Capital', 'BuildCorp',
];

const SERVICES_BY_CATEGORY: Record<string, string[]> = {
  'IT & Software': ['Cloud ERP', 'Custom Mobile Apps', 'Cybersecurity Audit'],
  'Printing & Packaging': ['Offset Commercial Print', 'Luxury Rigid Boxes', 'Eco Packaging'],
  'Architecture & Interiors': ['Commercial Interiors', 'Turnkey Office Design', 'Green Architecture'],
  'Legal & Compliance': ['Corporate Contracts', 'IP & Trademarks', 'M&A Advisory'],
  'Logistics & Supply Chain': ['Cold-Chain Freight', 'Pan-India Warehousing', 'Customs Clearance'],
  'Marketing & Branding': ['B2B Demand Gen', 'Brand Identity', 'Performance Media'],
  'Finance & Advisory': ['Working Capital Structuring', 'Virtual CFO', 'Tax Strategy'],
  'Construction & Real Estate': ['Industrial Sheds', 'Commercial Leasing', 'MEP Contracting'],
};

async function main() {
  console.log('Seeding NEXORA 8-Communities database...');

  // Clean existing operational data in dependency order
  await prisma.notification.deleteMany();
  await prisma.mentorshipRequest.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.membership.deleteMany();
  await prisma.contactInquiry.deleteMany();
  await prisma.jobApplication.deleteMany();
  await prisma.jobPosting.deleteMany();
  await prisma.memberExperience.deleteMany();
  await prisma.networkingTip.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.galleryAlbum.deleteMany();
  await prisma.ideaReply.deleteMany();
  await prisma.ideaPost.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.marketplaceListing.deleteMany();
  await prisma.feedComment.deleteMany();
  await prisma.feedBookmark.deleteMany();
  await prisma.feedLike.deleteMany();
  await prisma.feedPost.deleteMany();
  await prisma.attendanceLog.deleteMany();
  await prisma.visitorPass.deleteMany();
  await prisma.eventRsvp.deleteMany();
  await prisma.event.deleteMany();
  await prisma.referralStatusHistory.deleteMany();
  await prisma.referral.deleteMany();
  await prisma.powerTeamMember.deleteMany();
  await prisma.powerTeam.deleteMany();
  await prisma.oneToOneMeeting.deleteMany();
  await prisma.favouriteMember.deleteMany();
  await prisma.connection.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.otpCode.deleteMany();
  await prisma.memberProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.chapter.deleteMany();
  await prisma.community.deleteMany();

  const passwordHash = await bcrypt.hash('Nexora@2026', 10);

  // 1. Seed all 8 Communities & 2 Chapters each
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
          fullName: meta.name,
          tagline: meta.tagline,
          cadence: meta.cadence,
          exclusivity: meta.exclusivity,
          annualFeeInr: meta.annualFeeInr,
          allowCrossCommunityReferrals: true,
          accentColor: meta.accentColor,
        },
      },
    });
    communities.push({
      id: community.id,
      slug: community.slug,
      name: community.name,
      shortName: meta.shortName,
    });

    const cityA = CITIES[i % CITIES.length];
    const cityB = CITIES[(i + 2) % CITIES.length];

    const ch1 = await prisma.chapter.create({
      data: {
        communityId: community.id,
        name: `${meta.shortName} ${cityA} Central`,
        city: cityA,
        meetingDay: i % 2 === 0 ? 'Tuesday 7:30 AM' : 'Thursday 8:00 AM',
      },
    });
    const ch2 = await prisma.chapter.create({
      data: {
        communityId: community.id,
        name: `${meta.shortName} ${cityB} Titans`,
        city: cityB,
        meetingDay: i % 2 === 0 ? 'Friday 8:00 AM' : 'Wednesday 7:45 AM',
      },
    });
    chaptersByCommunity[community.id] = [ch1, ch2];
  }

  // 2. Seed 4 sample members per community (32 members total) with diverse roles & privacy scopes
  const members: Array<{
    id: string;
    userId: string;
    fullName: string;
    businessName: string;
    category: string;
    city: string;
    chapterId: string;
    communityId: string;
    communityName: string;
  }> = [];

  let counter = 0;
  for (let cIdx = 0; cIdx < communities.length; cIdx++) {
    const comm = communities[cIdx];
    const chapters = chaptersByCommunity[comm.id];

    for (let mIdx = 0; mIdx < 4; mIdx++) {
      const idx = counter++;
      const firstName = FIRST_NAMES[idx % FIRST_NAMES.length];
      const lastName = LAST_NAMES[(idx + cIdx) % LAST_NAMES.length];
      const fullName = `${firstName} ${lastName}`;
      const category = BUSINESS_CATEGORIES[(idx + mIdx) % BUSINESS_CATEGORIES.length];
      const suffix = BIZ_SUFFIXES[(idx + mIdx) % BIZ_SUFFIXES.length];
      const businessName = `${lastName} ${suffix}`;
      const chapter = chapters[mIdx % chapters.length];

      const phone = `+9198765${String(10000 + idx).slice(0, 5)}`;
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${idx}@nexora-biz.in`;

      let role: Role = Role.MEMBER;
      if (cIdx === 0 && mIdx === 0) role = Role.SUPER_ADMIN;
      else if (mIdx === 0) role = Role.COMMUNITY_ADMIN;
      else if (mIdx === 1) role = Role.CHAPTER_HEAD;

      const phoneScope =
        mIdx === 0
          ? VisibilityScope.ALL_COMMUNITIES
          : mIdx === 1
            ? VisibilityScope.HOME_COMMUNITY
            : mIdx === 2
              ? VisibilityScope.HOME_CHAPTER
              : VisibilityScope.ALL_COMMUNITIES;

      const emailScope =
        mIdx === 2 ? VisibilityScope.HOME_COMMUNITY : VisibilityScope.ALL_COMMUNITIES;

      const user = await prisma.user.create({
        data: {
          phone,
          email,
          passwordHash,
          role,
          isVerified: true,
        },
      });

      const badges: string[] = [TRUST_BADGES[2]]; // Verified Business
      if (mIdx % 2 === 0) badges.push(TRUST_BADGES[0]); // Top Connector
      if (cIdx % 2 === 0) badges.push(TRUST_BADGES[1]); // Cross-Community Bridge
      if (mIdx === 0) badges.push(TRUST_BADGES[3]); // Givers Gain

      const profile = await prisma.memberProfile.create({
        data: {
          userId: user.id,
          chapterId: chapter.id,
          fullName,
          businessName,
          category,
          city: chapter.city,
          services: SERVICES_BY_CATEGORY[category] || ['B2B Consulting', 'Enterprise Delivery'],
          bio: `Founder at ${businessName} (${comm.name}). Focused on high-trust B2B collaborations across all 8 NEXORA communities.`,
          avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=EFECE6&color=111111&bold=true`,
          phoneVisibleScope: phoneScope,
          emailVisibleScope: emailScope,
          trustBadges: badges,
        },
      });

      members.push({
        id: profile.id,
        userId: user.id,
        fullName,
        businessName,
        category,
        city: chapter.city,
        chapterId: chapter.id,
        communityId: comm.id,
        communityName: comm.name,
      });

      // Membership + Invoice for the first 8 members (and primary demo user)
      if (mIdx === 0 || idx === 0) {
        await prisma.membership.create({
          data: {
            memberId: profile.id,
            planName: `${comm.name} + Cross-Bridge Pro`,
            tier: 'CROSS_BRIDGE_PRO',
            status: 'ACTIVE',
            amountInr: 28000,
            renewalAt: new Date(Date.now() + 180 * 24 * 3600 * 1000),
          },
        });
        await prisma.invoice.create({
          data: {
            memberId: profile.id,
            invoiceNumber: `INV-NX-2026-${100 + idx}`,
            description: `Annual Membership (${comm.name} + 8-Community Bridge)`,
            amountInr: 28000,
            status: 'PAID',
          },
        });
      }
    }
  }

  const demoPrimary = members[0];

  // 3. Connections & Favourites
  for (let i = 1; i <= 6; i++) {
    const target = members[i * 4]; // from different communities!
    if (!target) continue;
    await prisma.connection.create({
      data: {
        requesterId: demoPrimary.id,
        addresseeId: target.id,
        status: i <= 4 ? ConnectionStatus.CONNECTED : ConnectionStatus.REQUESTED,
      },
    });
  }
  await prisma.favouriteMember.create({
    data: { ownerId: demoPrimary.id, targetId: members[4].id },
  });
  await prisma.favouriteMember.create({
    data: { ownerId: demoPrimary.id, targetId: members[8].id },
  });

  // 4. Cross-Community Power Teams
  const powerTeam1 = await prisma.powerTeam.create({
    data: {
      name: 'Commercial Build & Workplace Turnkey',
      description: 'Cross-community Architect, Interiors, Construction & Legal alliance delivering enterprise offices.',
      industry: 'Real Estate & Architecture',
      isCrossCommunity: true,
    },
  });
  const powerTeam2 = await prisma.powerTeam.create({
    data: {
      name: 'D2C & B2B Growth Engine',
      description: 'IT, Packaging, Branding & Cold-Chain Logistics partners across BNI, UBN, VBN, and GSC.',
      industry: 'Commerce & Digital Growth',
      isCrossCommunity: true,
    },
  });

  for (const m of [members[0], members[4], members[10], members[14]]) {
    await prisma.powerTeamMember.create({
      data: { powerTeamId: powerTeam1.id, memberId: m.id, roleInTeam: m.category },
    });
  }
  for (const m of [members[1], members[8], members[17], members[28]]) {
    await prisma.powerTeamMember.create({
      data: { powerTeamId: powerTeam2.id, memberId: m.id, roleInTeam: m.category },
    });
  }

  // 5. One-to-One Meetings
  await prisma.oneToOneMeeting.create({
    data: {
      requesterId: demoPrimary.id,
      inviteeId: members[4].id,
      scheduledAt: new Date(Date.now() + 2 * 24 * 3600 * 1000),
      mode: 'COFFEE',
      location: 'Blue Tokai, BKC Mumbai',
      agenda: 'Explore cross-community referrals for commercial SaaS & packaging accounts.',
      status: 'CONFIRMED',
    },
  });

  // 6. Cross-Community & Intra-Community Referrals + TYFCB
  const referralSeeds = [
    {
      from: members[0],
      to: members[4],
      prospectName: 'Apex Retail Pvt Ltd',
      prospectContact: '+91 98201 11223',
      notes: 'Needs luxury rigid boxes for 15,000 festive hampers.',
      urgency: 'HIGH',
      status: ReferralStatus.CONVERTED,
      tyfcbAmount: 485000,
    },
    {
      from: members[8],
      to: members[0],
      prospectName: 'Zenith Logistics Group',
      prospectContact: '+91 98450 33445',
      notes: 'Looking for custom fleet tracking ERP integration.',
      urgency: 'URGENT',
      status: ReferralStatus.CONVERTED,
      tyfcbAmount: 920000,
    },
    {
      from: members[0],
      to: members[12],
      prospectName: 'Kora Hospitality',
      prospectContact: '+91 98112 77889',
      notes: 'Trademark filing + vendor contract overhaul.',
      urgency: 'NORMAL',
      status: ReferralStatus.IN_PROGRESS,
      tyfcbAmount: null,
    },
    {
      from: members[16],
      to: members[0],
      prospectName: 'Veda MedTech',
      prospectContact: '+91 99001 44556',
      notes: 'Cloud migration + compliance portal.',
      urgency: 'HIGH',
      status: ReferralStatus.ACCEPTED,
      tyfcbAmount: null,
    },
    {
      from: members[20],
      to: members[24],
      prospectName: 'Horizon Pharma',
      prospectContact: '+91 98220 99881',
      notes: 'Cold-chain transport for western corridor.',
      urgency: 'NORMAL',
      status: ReferralStatus.CONTACTED,
      tyfcbAmount: null,
    },
    {
      from: members[0],
      to: members[1],
      prospectName: 'Nova FinServ',
      prospectContact: '+91 98204 55110',
      notes: 'Intra-community lead for brand print collateral.',
      urgency: 'LOW',
      status: ReferralStatus.PENDING,
      tyfcbAmount: null,
    },
  ];

  for (const r of referralSeeds) {
    const created = await prisma.referral.create({
      data: {
        fromMemberId: r.from.id,
        toMemberId: r.to.id,
        sourceCommunityId: r.from.communityId,
        targetCommunityId: r.to.communityId,
        prospectName: r.prospectName,
        prospectContact: r.prospectContact,
        notes: r.notes,
        urgency: r.urgency,
        status: r.status,
        tyfcbAmount: r.tyfcbAmount,
      },
    });
    await prisma.referralStatusHistory.create({
      data: {
        referralId: created.id,
        fromStatus: null,
        toStatus: r.status,
        note: 'Initial seeded referral state',
        changedBy: r.from.fullName,
      },
    });
  }

  // 7. Joint Multi-Community Events + Chapter Meetings
  const now = Date.now();
  const jointEvent1 = await prisma.event.create({
    data: {
      title: 'NEXORA 8-Communities Annual Synergy Summit 2026',
      description:
        'Flagship cross-community conclave uniting BNI, Business Positive, UBN, JBN, VBN, V2VBN, PBN & GSC for live deal tables, keynote panels, and verified QR networking.',
      location: 'Jio World Convention Centre, BKC, Mumbai',
      startAt: new Date(now + 5 * 24 * 3600 * 1000),
      endAt: new Date(now + 5 * 24 * 3600 * 1000 + 8 * 3600 * 1000),
      isJointEvent: true,
      participatingCommunityIds: communities.map((c) => c.id),
    },
  });

  const jointEvent2 = await prisma.event.create({
    data: {
      title: 'Cross-Community Manufacturing & Tech Expo',
      description:
        'Co-hosted by UBN, PBN, V2VBN & GSC — B2B procurement showcase, buyer-seller meets, and Power Team roundtables.',
      location: 'BIEC Convention Hall, Bengaluru',
      startAt: new Date(now + 12 * 24 * 3600 * 1000),
      endAt: new Date(now + 12 * 24 * 3600 * 1000 + 6 * 3600 * 1000),
      isJointEvent: true,
      participatingCommunityIds: [
        communities[2].id,
        communities[5].id,
        communities[6].id,
        communities[7].id,
      ],
    },
  });

  const chapterEvent = await prisma.event.create({
    data: {
      title: 'BNI Mumbai Central — Weekly Chapter Breakfast & 60s Pitch',
      description: 'Weekly structured chapter meeting with visitor orientation and referral pass.',
      location: 'Taj Lands End, Bandra, Mumbai',
      startAt: new Date(now + 2 * 24 * 3600 * 1000),
      endAt: new Date(now + 2 * 24 * 3600 * 1000 + 2 * 3600 * 1000),
      isJointEvent: false,
      participatingCommunityIds: [communities[0].id],
    },
  });

  await prisma.eventRsvp.create({
    data: {
      eventId: jointEvent1.id,
      memberId: demoPrimary.id,
      status: 'GOING',
      ticketCode: 'NX-SUMMIT-001',
    },
  });

  await prisma.visitorPass.create({
    data: {
      eventId: jointEvent1.id,
      invitedById: demoPrimary.id,
      visitorName: 'Rakesh Malhotra',
      visitorPhone: '+919820012345',
      visitorEmail: 'rakesh@malhotraindustries.in',
      visitorBusiness: 'Malhotra Precision Tools',
      qrToken: 'NX-VISITOR-DEMO-001',
    },
  });

  // 8. Feed Posts (Instagram-style visual community feed)
  const feedSeeds = [
    {
      author: members[0],
      imageUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=900',
      caption:
        'Closed ₹9.2L cross-community ERP deal via a warm referral from UBN Bengaluru! True Givers Gain in action across NEXORA.',
      hashtags: ['#CrossCommunity', '#TYFCB', '#BNI', '#UBN'],
      likes: 42,
    },
    {
      author: members[4],
      imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900',
      caption:
        'Behind the scenes at our Business Positive × JBN Founder Roundtable. 38 founders, 14 live partnerships initiated!',
      hashtags: ['#BusinessPositive', '#JBN', '#FounderCircle'],
      likes: 31,
    },
    {
      author: members[14],
      imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=900',
      caption:
        'Just handed over a 18,000 sq ft sustainable workspace in Pune built completely by our 4-community Power Team.',
      hashtags: ['#PowerTeam', '#Architecture', '#NEXORA'],
      likes: 57,
    },
  ];

  for (const f of feedSeeds) {
    const post = await prisma.feedPost.create({
      data: {
        authorId: f.author.id,
        imageUrl: f.imageUrl,
        caption: f.caption,
        hashtags: f.hashtags,
        likes: f.likes,
      },
    });
    await prisma.feedComment.create({
      data: {
        postId: post.id,
        memberId: members[8].id,
        content: 'Incredible milestone! Excited to collaborate at the Joint Summit.',
      },
    });
  }

  // 9. Marketplace Listings (Products, Services, RFQs)
  await prisma.marketplaceListing.createMany({
    data: [
      {
        authorId: members[4].id,
        type: 'PRODUCT',
        title: 'Custom Foil-Stamped Festive Corporate Packaging (MOQ 500)',
        description: 'FSC-certified rigid boxes with magnetic closure and custom inserts. Pan-India dispatch in 7 days.',
        category: 'Printing & Packaging',
        budget: '₹280 – ₹650 / unit',
      },
      {
        authorId: members[0].id,
        type: 'SERVICE',
        title: 'Zero-Downtime Cloud & ERP Modernization Sprint',
        description: '4-week discovery and implementation package tailored for SME manufacturers and distributors.',
        category: 'IT & Software',
        budget: '₹3.5L fixed scope',
      },
      {
        authorId: members[20].id,
        type: 'REQUIREMENT',
        title: 'RFQ: Need Turnkey Interior Contractor for 12,000 sq ft Tech Hub',
        description: 'Looking for verified Architecture + MEP + Furniture partners across any of the 8 NEXORA communities in Bengaluru.',
        category: 'Architecture & Interiors',
        budget: '₹1.8 Cr – ₹2.2 Cr',
      },
    ],
  });

  // 10. Conversations, Messages, Announcements & Idea Wall
  const convo1 = await prisma.conversation.create({
    data: {
      kind: 'DIRECT',
      title: `${members[4].fullName}`,
      participantAId: demoPrimary.id,
      participantBId: members[4].id,
    },
  });
  await prisma.message.createMany({
    data: [
      {
        conversationId: convo1.id,
        senderId: members[4].id,
        content: 'Hi Aarav! Thanks for connecting on NEXORA. Loved the Apex Retail referral.',
      },
      {
        conversationId: convo1.id,
        senderId: demoPrimary.id,
        content: 'Pleasure! Let us catch up before the 8-Community Summit to align on Q1 referrals.',
      },
    ],
  });

  const ideaRoom = await prisma.conversation.create({
    data: {
      kind: 'IDEA_ROOM',
      title: 'Cross-Community Export & D2C Alliance',
      communityId: null,
    },
  });
  await prisma.message.create({
    data: {
      conversationId: ideaRoom.id,
      senderId: members[28].id,
      content: 'Welcome to the GSC × PBN × BNI Export Alliance room! Drop your target geographies here.',
    },
  });

  await prisma.announcement.createMany({
    data: [
      {
        communityId: null,
        title: 'Joint 8-Community Summit Registration Now Open',
        body: 'All verified members across BNI, Business Positive, UBN, JBN, VBN, V2VBN, PBN, and GSC can now generate up to 3 Visitor QR Passes.',
        authorName: 'NEXORA Central Council',
        pinned: true,
      },
      {
        communityId: communities[0].id,
        title: 'BNI Mumbai Central — Category Spotlights Open',
        body: 'Submit your 8-minute feature presentation deck before Friday 5 PM.',
        authorName: 'Chapter Leadership Team',
        pinned: false,
      },
    ],
  });

  const idea1 = await prisma.ideaPost.create({
    data: {
      authorId: members[12].id,
      title: 'Shared SME Export Legal & Compliance Desk across all 8 Communities',
      summary:
        'Proposal to bundle GST, customs, and IP compliance retainers for manufacturing members across PBN, UBN, and GSC.',
      topic: 'Cross-Community Partnership',
      seeking: 'Logistics & Finance Partners',
    },
  });
  await prisma.ideaReply.create({
    data: {
      ideaId: idea1.id,
      authorId: demoPrimary.id,
      content: 'We can contribute an automated document-workflow portal for participating members!',
    },
  });

  // 11. Drawer Content: Blogs, Networking Tips, Gallery, Member Experiences, Careers
  await prisma.blogPost.createMany({
    data: [
      {
        title: 'The Cross-Community Multiplier: Why 8 Networks Beat 1 Silo',
        category: 'Cross-Networking',
        authorName: 'NEXORA Editorial',
        readMinutes: 5,
        excerpt: 'How structured trust from your home chapter unlocks exponential deal flow across neighboring business communities.',
        content:
          'Business owners often hit a referral ceiling inside a single 40-member chapter. By bridging BNI, Business Positive, UBN, JBN, VBN, V2VBN, PBN, and GSC while preserving local seat exclusivity, NEXORA turns warm trust into an 8x market reach...',
        coverUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800',
      },
      {
        title: 'Structuring High-Converting 1-to-1 Coffee Meetings',
        category: 'Referral Strategy',
        authorName: 'Priya Sharma',
        readMinutes: 4,
        excerpt: 'Use the GAINS framework before every 1-to-1 so both members leave with actionable referral triggers.',
        content:
          'Great 1-to-1s are never random catch-ups. Share your ideal client profile, recent wins, and two specific introductions you can offer right now...',
        coverUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800',
      },
    ],
  });

  await prisma.networkingTip.createMany({
    data: [
      {
        title: 'The 30-Second High-Contrast Pitch Formula',
        category: '30-Sec Pitch',
        durationSec: 30,
        summary: 'Hook with a concrete client pain, state your specific solution, and finish with a single referral ask.',
        steps: [
          '0–8s: Name + Business + One unexpected client problem you solve.',
          '8–22s: Proof metric (e.g., saved 18% logistics cost in 60 days).',
          '22–30s: Specific ask ("Looking for a warm intro to CFOs of 50+ bed hospitals").',
        ],
      },
      {
        title: '60-Second Cross-Community Spotlight',
        category: '60-Sec Pitch',
        durationSec: 60,
        summary: 'Adapted for joint summits where listeners do not know your chapter terminology.',
        steps: [
          'Lead with your Home Community & Chapter credibility.',
          'Explain one non-competing Power Team synergy you are seeking.',
          'Offer a low-friction audit or sample for cross-community partners.',
        ],
      },
      {
        title: 'Cross-Community Referral Etiquette',
        category: 'Referral Etiquette',
        durationSec: null,
        summary: 'Always double-opt-in the prospect and update referral status within 48 hours.',
        steps: [
          'Brief the prospect before sharing their contact details.',
          'Log status changes promptly so the giver earns TYFCB attribution.',
          'Respect target member privacy visibility settings at all times.',
        ],
      },
    ],
  });

  await prisma.galleryAlbum.createMany({
    data: [
      {
        title: 'NEXORA Kickoff Conclave — Mumbai',
        community: 'All 8 Communities',
        eventDate: 'November 2026',
        coverUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=900',
        mediaItems: [
          {
            id: 'm1',
            type: 'photo',
            url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200',
            caption: 'Keynote opening with all 8 Community Heads on stage.',
          },
          {
            id: 'm2',
            type: 'photo',
            url: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=1200',
            caption: 'Power Team speed-matching lounge.',
          },
        ],
      },
      {
        title: 'UBN × PBN Industrial Buyer-Seller Meet',
        community: 'UBN & PBN',
        eventDate: 'October 2026',
        coverUrl: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=900',
        mediaItems: [
          {
            id: 'm3',
            type: 'photo',
            url: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=1200',
            caption: '42 manufacturing founders showcasing export lines.',
          },
        ],
      },
    ],
  });

  await prisma.memberExperience.createMany({
    data: [
      {
        memberId: members[4].id,
        headline: '₹14.5L in Cross-Community Packaging Orders in 90 Days',
        story:
          'Joining NEXORA connected my Business Positive chapter directly with D2C founders in BNI and V2VBN. Three warm introductions converted into annual retainers.',
        dealValue: '₹14,50,000',
        partnerCommunity: 'BNI & V2VBN',
        rating: 5,
      },
      {
        memberId: members[14].id,
        headline: 'Built a 4-Community Turnkey Architecture Power Team',
        story:
          'Our UBN architecture firm teamed up with an electrical contractor from PBN and legal counsel from JBN to win a corporate campus mandate.',
        dealValue: '₹62,00,000',
        partnerCommunity: 'UBN, PBN & JBN',
        rating: 5,
      },
    ],
  });

  await prisma.jobPosting.createMany({
    data: [
      {
        companyName: demoPrimary.businessName,
        community: 'BNI',
        title: 'Senior Full-Stack TypeScript Engineer',
        location: 'Mumbai (Hybrid)',
        jobType: 'Full-Time',
        description: 'Build enterprise B2B SaaS workflows for NEXORA member clients using React Native, Node.js, and PostgreSQL.',
      },
      {
        companyName: members[4].businessName,
        community: 'Business Positive',
        title: 'Key Account Manager — Enterprise Packaging',
        location: 'Bengaluru',
        jobType: 'Full-Time',
        description: 'Manage D2C and FMCG packaging accounts generated through NEXORA cross-community referrals.',
      },
      {
        companyName: members[24].businessName,
        community: 'PBN',
        title: 'Supply Chain Operations Analyst',
        location: 'Pune',
        jobType: 'Full-Time',
        description: 'Optimize cold-chain routing and warehouse SLA reporting across western India.',
      },
    ],
  });

  await prisma.mentorshipRequest.create({
    data: {
      mentorId: members[4].id,
      menteeId: demoPrimary.id,
      topic: 'Scaling B2B Enterprise Distribution',
      message: 'Would love 2 monthly sessions on manufacturing channel partnerships.',
      status: 'ACCEPTED',
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: demoPrimary.userId,
        title: 'New Cross-Community Referral Received',
        body: `${members[8].fullName} (${members[8].communityName}) sent you a referral for Zenith Logistics Group.`,
        kind: 'REFERRAL',
      },
      {
        userId: demoPrimary.userId,
        title: '1-to-1 Meeting Confirmed',
        body: `Your coffee meeting with ${members[4].fullName} at Blue Tokai BKC is confirmed.`,
        kind: 'MEETING',
      },
    ],
  });

  console.log(`Seeded ${communities.length} communities, ${members.length} members, and full sample ecosystem!`);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
