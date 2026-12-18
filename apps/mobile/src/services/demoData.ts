import {
  AuthSessionResponse,
  ConnectionStatus,
  EIGHT_COMMUNITIES,
  EventDTO,
  FeedPostDTO,
  MarketplaceListingDTO,
  MemberPublicDTO,
  ReferralDTO,
  ReferralStatus,
  Role,
  VisibilityScope,
} from '@nexora/shared';

const DEMO_MEMBERS: MemberPublicDTO[] = [
  {
    id: 'demo-m-1',
    userId: 'demo-u-1',
    chapterId: 'ch-bni-1',
    chapterName: 'BNI Mumbai Central',
    communityId: 'bni',
    communityName: 'BNI',
    communitySlug: 'bni',
    fullName: 'Aarav Mehta',
    businessName: 'Mehta Systems Pvt Ltd',
    category: 'IT & Software',
    city: 'Mumbai',
    services: ['Cloud ERP', 'Custom Mobile Apps', 'Cybersecurity Audit'],
    bio: 'Founder at Mehta Systems (BNI). Helping SMEs scale across all 8 NEXORA communities.',
    avatarUrl: null,
    trustBadges: ['Verified Business', 'Top Connector', 'Cross-Community Bridge'],
    phoneVisibleScope: VisibilityScope.ALL_COMMUNITIES,
    emailVisibleScope: VisibilityScope.ALL_COMMUNITIES,
    phone: '+91 98765 10000',
    email: 'aarav.mehta@nexora-biz.in',
    isContactPhoneVisible: true,
    isContactEmailVisible: true,
    connectionStatus: null,
    isFavourite: false,
  },
  {
    id: 'demo-m-2',
    userId: 'demo-u-2',
    chapterId: 'ch-bp-1',
    chapterName: 'Business Positive Bengaluru Central',
    communityId: 'business-positive',
    communityName: 'Business Positive',
    communitySlug: 'business-positive',
    fullName: 'Priya Sharma',
    businessName: 'Sharma PrintWorks',
    category: 'Printing & Packaging',
    city: 'Bengaluru',
    services: ['Luxury Rigid Boxes', 'Eco Packaging'],
    bio: 'Enterprise packaging supplier bridging Business Positive with BNI & V2VBN.',
    avatarUrl: null,
    trustBadges: ['Verified Business', 'Givers Gain'],
    phoneVisibleScope: VisibilityScope.HOME_COMMUNITY,
    emailVisibleScope: VisibilityScope.ALL_COMMUNITIES,
    phone: null,
    email: 'priya.sharma@nexora-biz.in',
    isContactPhoneVisible: false,
    isContactEmailVisible: true,
    connectionStatus: ConnectionStatus.CONNECTED,
    isFavourite: true,
  },
  {
    id: 'demo-m-3',
    userId: 'demo-u-3',
    chapterId: 'ch-ubn-1',
    chapterName: 'UBN Pune Titans',
    communityId: 'ubn',
    communityName: 'UBN',
    communitySlug: 'ubn',
    fullName: 'Rohan Desai',
    businessName: 'Desai Studio',
    category: 'Architecture & Interiors',
    city: 'Pune',
    services: ['Commercial Interiors', 'Turnkey Office Design'],
    bio: 'Leading commercial turnkey workplaces across UBN, PBN, and JBN Power Teams.',
    avatarUrl: null,
    trustBadges: ['Verified Business', 'Cross-Community Bridge'],
    phoneVisibleScope: VisibilityScope.HOME_CHAPTER,
    emailVisibleScope: VisibilityScope.HOME_COMMUNITY,
    phone: null,
    email: null,
    isContactPhoneVisible: false,
    isContactEmailVisible: false,
    connectionStatus: ConnectionStatus.CONNECTED,
    isFavourite: false,
  },
  {
    id: 'demo-m-4',
    userId: 'demo-u-4',
    chapterId: 'ch-gsc-1',
    chapterName: 'GSC Mumbai Executive',
    communityId: 'gsc',
    communityName: 'GSC',
    communitySlug: 'gsc',
    fullName: 'Meera Iyer',
    businessName: 'Iyer Legal LLP',
    category: 'Legal & Compliance',
    city: 'Mumbai',
    services: ['Corporate Contracts', 'IP & Trademarks'],
    bio: 'Cross-border M&A and compliance counsel across GSC & BNI.',
    avatarUrl: null,
    trustBadges: ['Verified Business', 'Top Connector'],
    phoneVisibleScope: VisibilityScope.ALL_COMMUNITIES,
    emailVisibleScope: VisibilityScope.ALL_COMMUNITIES,
    phone: '+91 98204 55110',
    email: 'meera.iyer@nexora-biz.in',
    isContactPhoneVisible: true,
    isContactEmailVisible: true,
    connectionStatus: ConnectionStatus.REQUESTED,
    isFavourite: false,
  },
];

export const DEMO_SESSION: AuthSessionResponse = {
  accessToken: 'DEMO_MODE_TOKEN',
  refreshToken: 'DEMO_MODE_REFRESH',
  user: {
    id: 'demo-u-1',
    phone: '+91 98765 10000',
    email: 'aarav.mehta@nexora-biz.in',
    role: Role.SUPER_ADMIN,
    isVerified: true,
    hasProfile: true,
    profile: DEMO_MEMBERS[0],
  },
};

const DEMO_EVENTS: Array<EventDTO & { userTicketCode?: string | null; checkedIn?: boolean }> = [
  {
    id: 'ev-1',
    title: 'NEXORA 8-Communities Annual Synergy Summit 2026',
    description:
      'Flagship cross-community conclave uniting BNI, Business Positive, UBN, JBN, VBN, V2VBN, PBN & GSC.',
    location: 'Jio World Convention Centre, BKC, Mumbai',
    startAt: new Date(Date.now() + 5 * 86400000).toISOString(),
    endAt: new Date(Date.now() + 5 * 86400000 + 28800000).toISOString(),
    isJointEvent: true,
    participatingCommunityIds: EIGHT_COMMUNITIES.map((c) => c.slug),
    participatingCommunities: EIGHT_COMMUNITIES.map((c) => ({
      id: c.slug,
      name: c.shortName,
      slug: c.slug,
    })),
    rsvpCount: 148,
    hasRsvped: true,
    userTicketCode: 'NX-SUMMIT-001',
    checkedIn: false,
  },
  {
    id: 'ev-2',
    title: 'Cross-Community Manufacturing & Tech Expo',
    description: 'Co-hosted by UBN, PBN, V2VBN & GSC — B2B procurement showcase.',
    location: 'BIEC Convention Hall, Bengaluru',
    startAt: new Date(Date.now() + 12 * 86400000).toISOString(),
    endAt: new Date(Date.now() + 12 * 86400000 + 21600000).toISOString(),
    isJointEvent: true,
    participatingCommunityIds: ['ubn', 'v2vbn', 'pbn', 'gsc'],
    participatingCommunities: [
      { id: 'ubn', name: 'UBN', slug: 'ubn' },
      { id: 'v2vbn', name: 'V2VBN', slug: 'v2vbn' },
      { id: 'pbn', name: 'PBN', slug: 'pbn' },
      { id: 'gsc', name: 'GSC', slug: 'gsc' },
    ],
    rsvpCount: 92,
    hasRsvped: false,
    userTicketCode: null,
    checkedIn: false,
  },
];

const DEMO_REFERRALS: ReferralDTO[] = [
  {
    id: 'ref-1',
    fromMemberId: 'demo-m-1',
    fromMemberName: 'Aarav Mehta',
    fromBusinessName: 'Mehta Systems Pvt Ltd',
    toMemberId: 'demo-m-2',
    toMemberName: 'Priya Sharma',
    toBusinessName: 'Sharma PrintWorks',
    sourceCommunityId: 'bni',
    sourceCommunityName: 'BNI',
    targetCommunityId: 'business-positive',
    targetCommunityName: 'Business Positive',
    isCrossCommunity: true,
    prospectName: 'Apex Retail Pvt Ltd',
    prospectContact: '+91 98201 11223',
    notes: 'Needs luxury rigid boxes for 15,000 festive hampers.',
    urgency: 'HIGH',
    status: ReferralStatus.CONVERTED,
    tyfcbAmount: 485000,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ref-2',
    fromMemberId: 'demo-m-3',
    fromMemberName: 'Rohan Desai',
    fromBusinessName: 'Desai Studio',
    toMemberId: 'demo-m-1',
    toMemberName: 'Aarav Mehta',
    toBusinessName: 'Mehta Systems Pvt Ltd',
    sourceCommunityId: 'ubn',
    sourceCommunityName: 'UBN',
    targetCommunityId: 'bni',
    targetCommunityName: 'BNI',
    isCrossCommunity: true,
    prospectName: 'Zenith Logistics Group',
    prospectContact: '+91 98450 33445',
    notes: 'Looking for custom fleet tracking ERP integration.',
    urgency: 'URGENT',
    status: ReferralStatus.CONVERTED,
    tyfcbAmount: 920000,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const DEMO_FEEDS: FeedPostDTO[] = [
  {
    id: 'feed-1',
    authorId: 'demo-m-1',
    authorName: 'Aarav Mehta',
    authorBusiness: 'Mehta Systems Pvt Ltd',
    authorCommunity: 'BNI',
    authorAvatarUrl: null,
    imageUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=900',
    caption: 'Closed ₹9.2L cross-community ERP deal via a warm referral from UBN Bengaluru!',
    hashtags: ['#CrossCommunity', '#TYFCB', '#BNI', '#UBN'],
    likes: 42,
    likedByMe: true,
    bookmarkedByMe: false,
    commentCount: 2,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'feed-2',
    authorId: 'demo-m-2',
    authorName: 'Priya Sharma',
    authorBusiness: 'Sharma PrintWorks',
    authorCommunity: 'Business Positive',
    authorAvatarUrl: null,
    imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900',
    caption: 'Behind the scenes at our Business Positive × JBN Founder Roundtable.',
    hashtags: ['#BusinessPositive', '#JBN', '#FounderCircle'],
    likes: 31,
    likedByMe: false,
    bookmarkedByMe: true,
    commentCount: 1,
    createdAt: new Date().toISOString(),
  },
];

const DEMO_MARKETPLACE: MarketplaceListingDTO[] = [
  {
    id: 'mkt-1',
    authorId: 'demo-m-2',
    authorName: 'Priya Sharma',
    authorBusiness: 'Sharma PrintWorks',
    authorCommunity: 'Business Positive',
    type: 'PRODUCT',
    title: 'Custom Foil-Stamped Festive Corporate Packaging (MOQ 500)',
    description: 'FSC-certified rigid boxes with magnetic closure and pan-India dispatch.',
    category: 'Printing & Packaging',
    budget: '₹280 – ₹650 / unit',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'mkt-2',
    authorId: 'demo-m-3',
    authorName: 'Rohan Desai',
    authorBusiness: 'Desai Studio',
    authorCommunity: 'UBN',
    type: 'REQUIREMENT',
    title: 'RFQ: Need Turnkey Interior Contractor for 12,000 sq ft Tech Hub',
    description: 'Seeking verified Architecture + MEP + Furniture partners across all 8 communities.',
    category: 'Architecture & Interiors',
    budget: '₹1.8 Cr – ₹2.2 Cr',
    createdAt: new Date().toISOString(),
  },
];

export function resolveDemoRequest<T>(path: string, options: RequestInit = {}): T {
  const cleanPath = path.split('?')[0];
  const method = (options.method || 'GET').toUpperCase();

  if (cleanPath === '/auth/me') {
    return DEMO_SESSION.user as unknown as T;
  }

  if (cleanPath === '/dashboard/home') {
    return {
      kpis: {
        connections: 18,
        events: DEMO_EVENTS.length,
        referrals: DEMO_REFERRALS.length,
        communities: 8,
        tyfcbTotal: 1405000,
      },
      unreadNotifications: 2,
      communities: EIGHT_COMMUNITIES.map((c) => ({
        id: c.slug,
        slug: c.slug,
        name: c.shortName,
        memberCount: 4,
      })),
      upcomingEvents: DEMO_EVENTS.map((e) => ({
        id: e.id,
        title: e.title,
        location: e.location,
        startAt: e.startAt,
        isJointEvent: e.isJointEvent,
        rsvpCount: e.rsvpCount || 0,
        hasRsvped: Boolean(e.hasRsvped),
        participatingCommunities: (e.participatingCommunities || []).map((c) => c.name),
      })),
      recentActivity: [
        {
          id: 'act-1',
          kind: 'REFERRAL',
          title: 'Rohan Desai (UBN) → Aarav Mehta (BNI)',
          subtitle: 'Prospect: Zenith Logistics Group • CONVERTED (₹9,20,000)',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'act-2',
          kind: 'FEED',
          title: 'Priya Sharma (Business Positive)',
          subtitle: 'Business Positive × JBN Founder Roundtable: 14 partnerships initiated!',
          createdAt: new Date().toISOString(),
        },
      ],
    } as unknown as T;
  }

  if (cleanPath === '/communities') {
    return EIGHT_COMMUNITIES.map((c) => ({
      id: c.slug,
      slug: c.slug,
      name: c.shortName,
      description: `${c.name} — ${c.tagline}`,
      logoUrl: null,
      rulesJson: {
        cadence: c.cadence,
        exclusivity: c.exclusivity,
        annualFeeInr: c.annualFeeInr,
      },
      chapterCount: 2,
      memberCount: 4,
    })) as unknown as T;
  }

  if (cleanPath.startsWith('/communities/')) {
    const slug = cleanPath.replace('/communities/', '');
    const meta = EIGHT_COMMUNITIES.find((c) => c.slug === slug) || EIGHT_COMMUNITIES[0];
    return {
      id: meta.slug,
      slug: meta.slug,
      name: meta.shortName,
      description: `${meta.name} — ${meta.tagline}`,
      logoUrl: null,
      rulesJson: {
        cadence: meta.cadence,
        exclusivity: meta.exclusivity,
        annualFeeInr: meta.annualFeeInr,
      },
      chapters: [
        {
          id: `${meta.slug}-ch1`,
          communityId: meta.slug,
          name: `${meta.shortName} Mumbai Central`,
          city: 'Mumbai',
          meetingDay: 'Tuesday 7:30 AM',
          memberCount: 4,
        },
        {
          id: `${meta.slug}-ch2`,
          communityId: meta.slug,
          name: `${meta.shortName} Bengaluru Titans`,
          city: 'Bengaluru',
          meetingDay: 'Thursday 8:00 AM',
          memberCount: 4,
        },
      ],
    } as unknown as T;
  }

  if (cleanPath === '/members' || cleanPath === '/members/contacts/discover') {
    return DEMO_MEMBERS as unknown as T;
  }

  if (cleanPath.startsWith('/members/') && method === 'GET') {
    const id = cleanPath.replace('/members/', '');
    return (DEMO_MEMBERS.find((m) => m.id === id) || DEMO_MEMBERS[0]) as unknown as T;
  }

  if (cleanPath === '/connections') {
    return [
      {
        id: 'conn-1',
        status: 'CONNECTED',
        direction: 'OUTGOING',
        peer: DEMO_MEMBERS[1],
      },
      {
        id: 'conn-2',
        status: 'REQUESTED',
        direction: 'INCOMING',
        peer: DEMO_MEMBERS[3],
      },
    ] as unknown as T;
  }

  if (cleanPath === '/power-teams') {
    return [
      {
        id: 'pt-1',
        name: 'Commercial Build & Workplace Turnkey',
        description: 'Architect + Interiors + Construction + Legal across UBN, BNI & GSC.',
        industry: 'Real Estate & Architecture',
        members: DEMO_MEMBERS.map((m) => ({
          id: m.id,
          fullName: m.fullName,
          businessName: m.businessName,
          category: m.category,
          communityName: m.communityName,
        })),
      },
    ] as unknown as T;
  }

  if (cleanPath === '/referrals') {
    if (method === 'POST') {
      const body = options.body ? JSON.parse(String(options.body)) : {};
      const newRef: ReferralDTO = {
        id: `ref-${Date.now()}`,
        fromMemberId: 'demo-m-1',
        fromMemberName: 'Aarav Mehta',
        fromBusinessName: 'Mehta Systems Pvt Ltd',
        toMemberId: body.toMemberId || 'demo-m-2',
        toMemberName: 'Priya Sharma',
        toBusinessName: 'Sharma PrintWorks',
        sourceCommunityId: 'bni',
        sourceCommunityName: 'BNI',
        targetCommunityId: 'business-positive',
        targetCommunityName: 'Business Positive',
        isCrossCommunity: true,
        prospectName: body.prospectName || 'New Prospect',
        prospectContact: body.prospectContact || '+91 98200 00000',
        notes: body.notes || null,
        urgency: body.urgency || 'NORMAL',
        status: ReferralStatus.PENDING,
        tyfcbAmount: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      DEMO_REFERRALS.unshift(newRef);
      return newRef as unknown as T;
    }
    return DEMO_REFERRALS as unknown as T;
  }

  if (cleanPath === '/referrals/analytics') {
    return {
      sentCount: 4,
      receivedCount: 3,
      crossCommunityCount: 5,
      intraCommunityCount: 2,
      convertedCount: 2,
      totalTyfcb: 1405000,
      conversionRate: 67,
      leaderboard: [
        {
          memberId: 'demo-m-3',
          fullName: 'Rohan Desai',
          communityName: 'UBN',
          referralsGiven: 6,
          tyfcbGenerated: 920000,
        },
        {
          memberId: 'demo-m-1',
          fullName: 'Aarav Mehta',
          communityName: 'BNI',
          referralsGiven: 5,
          tyfcbGenerated: 485000,
        },
      ],
    } as unknown as T;
  }

  if (cleanPath === '/events') {
    return DEMO_EVENTS as unknown as T;
  }

  if (cleanPath.endsWith('/visitor-pass') && method === 'POST') {
    return {
      qrToken: 'NX-VIS-DEMO99',
      inviteUrl: 'https://nexora.app/visitor/NX-VIS-DEMO99',
    } as unknown as T;
  }

  if (cleanPath.endsWith('/rsvp') && method === 'POST') {
    return { ticketCode: 'NX-DEMO-771', status: 'GOING' } as unknown as T;
  }

  if (cleanPath === '/feeds') {
    return DEMO_FEEDS as unknown as T;
  }

  if (cleanPath === '/marketplace') {
    return DEMO_MARKETPLACE as unknown as T;
  }

  if (cleanPath === '/conversations') {
    return [
      {
        id: 'convo-1',
        kind: 'DIRECT',
        title: 'Priya Sharma (Business Positive)',
        lastMessage: 'Loved the Apex Retail referral! Catching up at the Summit.',
        lastSenderName: 'Priya Sharma',
      },
      {
        id: 'convo-2',
        kind: 'IDEA_ROOM',
        title: 'Cross-Community Export & D2C Alliance',
        lastMessage: 'Welcome to the GSC × PBN × BNI Export Alliance room!',
        lastSenderName: 'Meera Iyer',
      },
    ] as unknown as T;
  }

  if (cleanPath.endsWith('/messages') && method === 'GET') {
    return [
      {
        id: 'msg-1',
        conversationId: 'convo-1',
        senderId: 'demo-m-2',
        senderName: 'Priya Sharma',
        senderCommunity: 'Business Positive',
        content: 'Hi Aarav! Thanks for connecting on NEXORA.',
        createdAt: new Date().toISOString(),
      },
    ] as unknown as T;
  }

  if (cleanPath === '/announcements') {
    return [
      {
        id: 'ann-1',
        title: 'Joint 8-Community Summit Registration Open',
        body: 'Verified members across all 8 communities can generate 3 Visitor QR Passes.',
        authorName: 'NEXORA Central Council',
        pinned: true,
      },
    ] as unknown as T;
  }

  if (cleanPath === '/ideas') {
    return [
      {
        id: 'idea-1',
        title: 'Shared SME Export Legal & Compliance Desk across 8 Communities',
        summary: 'Bundle GST, customs, and IP compliance retainers for PBN, UBN, and GSC members.',
        topic: 'Cross-Community Partnership',
        seeking: 'Logistics & Finance Partners',
        authorName: 'Meera Iyer',
        authorBusiness: 'Iyer Legal LLP',
        authorCommunity: 'GSC',
        replies: [
          {
            id: 'rep-1',
            content: 'Mehta Systems can contribute the compliance workflow portal!',
            authorName: 'Aarav Mehta',
            authorCommunity: 'BNI',
          },
        ],
      },
    ] as unknown as T;
  }

  if (cleanPath === '/networking-tips') {
    return [
      {
        id: 'tip-1',
        title: 'The 30-Second High-Contrast Pitch Formula',
        category: '30-Sec Pitch',
        durationSec: 30,
        summary: 'Hook with a concrete client pain, state your solution, and finish with a single ask.',
        steps: [
          '0–8s: Name + Business + One unexpected problem you solve.',
          '8–22s: Proof metric (e.g., 18% cost reduction in 60 days).',
          '22–30s: Specific warm intro ask.',
        ],
      },
    ] as unknown as T;
  }

  if (cleanPath === '/blogs') {
    return [
      {
        id: 'blog-1',
        title: 'The Cross-Community Multiplier: Why 8 Networks Beat 1 Silo',
        category: 'Cross-Networking',
        authorName: 'NEXORA Editorial',
        readMinutes: 5,
        excerpt: 'Turn structured home-chapter trust into 8x B2B deal flow.',
        content:
          'NEXORA bridges BNI, Business Positive, UBN, JBN, VBN, V2VBN, PBN, and GSC while keeping local seat exclusivity intact.',
      },
    ] as unknown as T;
  }

  if (cleanPath === '/gallery') {
    return [
      {
        id: 'gal-1',
        title: 'NEXORA Kickoff Conclave — Mumbai',
        community: 'All 8 Communities',
        eventDate: 'November 2026',
        coverUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=900',
        mediaItems: [
          {
            id: 'm1',
            type: 'photo',
            url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200',
            caption: 'Keynote opening with all 8 Community Heads.',
          },
        ],
      },
    ] as unknown as T;
  }

  if (cleanPath === '/member-experiences') {
    return [
      {
        id: 'exp-1',
        headline: '₹14.5L in Cross-Community Packaging Orders in 90 Days',
        story: 'Connected directly with D2C founders across BNI and V2VBN.',
        dealValue: '₹14,50,000',
        partnerCommunity: 'BNI & V2VBN',
        rating: 5,
        memberName: 'Priya Sharma',
        businessName: 'Sharma PrintWorks',
        homeCommunity: 'Business Positive',
      },
    ] as unknown as T;
  }

  if (cleanPath === '/careers') {
    return [
      {
        id: 'job-1',
        companyName: 'Mehta Systems Pvt Ltd',
        community: 'BNI',
        title: 'Senior Full-Stack TypeScript Engineer',
        location: 'Mumbai (Hybrid)',
        jobType: 'Full-Time',
        description: 'Build enterprise B2B SaaS workflows for NEXORA member clients.',
        applicationCount: 4,
      },
    ] as unknown as T;
  }

  if (cleanPath === '/profile/membership') {
    return {
      memberships: [
        {
          id: 'mem-1',
          planName: 'BNI + Cross-Bridge Pro',
          status: 'ACTIVE',
          amountInr: 28000,
          renewalAt: new Date(Date.now() + 180 * 86400000).toISOString(),
        },
      ],
      invoices: [
        {
          id: 'inv-1',
          invoiceNumber: 'INV-NX-2026-100',
          description: 'Annual Membership (BNI + 8-Community Bridge)',
          amountInr: 28000,
          status: 'PAID',
        },
      ],
    } as unknown as T;
  }

  if (cleanPath === '/profile/mentorship') {
    return {
      mentors: DEMO_MEMBERS.slice(1).map((m) => ({
        id: m.id,
        fullName: m.fullName,
        businessName: m.businessName,
        category: m.category,
        communityName: m.communityName,
        trustBadges: m.trustBadges,
      })),
      requests: [],
    } as unknown as T;
  }

  return {} as T;
}
