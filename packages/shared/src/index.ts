export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  COMMUNITY_ADMIN = 'COMMUNITY_ADMIN',
  CHAPTER_HEAD = 'CHAPTER_HEAD',
  MEMBER = 'MEMBER',
  VISITOR = 'VISITOR',
}

export enum VisibilityScope {
  HOME_CHAPTER = 'HOME_CHAPTER',
  HOME_COMMUNITY = 'HOME_COMMUNITY',
  ALL_COMMUNITIES = 'ALL_COMMUNITIES',
}

export enum ReferralStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  CONTACTED = 'CONTACTED',
  IN_PROGRESS = 'IN_PROGRESS',
  CONVERTED = 'CONVERTED',
  NOT_CONVERTED = 'NOT_CONVERTED',
  REJECTED = 'REJECTED',
}

export enum ConnectionStatus {
  REQUESTED = 'REQUESTED',
  CONNECTED = 'CONNECTED',
  DECLINED = 'DECLINED',
}

export type ReferralUrgency = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
export type MarketplaceListingType = 'PRODUCT' | 'SERVICE' | 'REQUIREMENT';

export const COMMUNITY_SLUGS = [
  'bni',
  'business-positive',
  'ubn',
  'jbn',
  'vbn',
  'v2vbn',
  'pbn',
  'gsc',
] as const;

export type CommunitySlug = (typeof COMMUNITY_SLUGS)[number];

export interface CommunitySeedMeta {
  slug: CommunitySlug;
  name: string;
  shortName: string;
  tagline: string;
  cadence: string;
  exclusivity: string;
  annualFeeInr: number;
  accentColor: string;
}

export const EIGHT_COMMUNITIES: CommunitySeedMeta[] = [
  {
    slug: 'bni',
    name: 'BNI (Business Network International)',
    shortName: 'BNI',
    tagline: 'Givers Gain across structured weekly chapters',
    cadence: 'Weekly Breakfast',
    exclusivity: 'Single-seat per category',
    annualFeeInr: 42000,
    accentColor: '#8B2635',
  },
  {
    slug: 'business-positive',
    name: 'Business Positive',
    shortName: 'Business Positive',
    tagline: 'High-trust entrepreneur circle focused on positive ROI',
    cadence: 'Bi-weekly Morning',
    exclusivity: 'Two seats per broad category',
    annualFeeInr: 24000,
    accentColor: '#1E7E34',
  },
  {
    slug: 'ubn',
    name: 'UBN',
    shortName: 'UBN',
    tagline: 'United Business Network for SME scale & partnerships',
    cadence: 'Weekly Roundtable',
    exclusivity: 'Single-seat per chapter',
    annualFeeInr: 28000,
    accentColor: '#2B4C7E',
  },
  {
    slug: 'jbn',
    name: 'JBN',
    shortName: 'JBN',
    tagline: 'Joint Business Network empowering founders & family enterprises',
    cadence: 'Bi-weekly Forum',
    exclusivity: 'Open collaborative seats',
    annualFeeInr: 22000,
    accentColor: '#6B4C35',
  },
  {
    slug: 'vbn',
    name: 'VBN',
    shortName: 'VBN',
    tagline: 'Visionary Business Network for service leaders & consultants',
    cadence: 'Weekly Meetup',
    exclusivity: 'Single-seat per niche',
    annualFeeInr: 26000,
    accentColor: '#4A5568',
  },
  {
    slug: 'v2vbn',
    name: 'V2VBN',
    shortName: 'V2VBN',
    tagline: 'Value-to-Value Business Network accelerating B2B deal flow',
    cadence: 'Bi-weekly Deal Desk',
    exclusivity: 'Category-balanced chapters',
    annualFeeInr: 30000,
    accentColor: '#5B3E82',
  },
  {
    slug: 'pbn',
    name: 'PBN',
    shortName: 'PBN',
    tagline: 'Progressive Business Network for manufacturing, trade & tech',
    cadence: 'Weekly Chapter Meet',
    exclusivity: 'Single-seat per sub-vertical',
    annualFeeInr: 25000,
    accentColor: '#2C6E6B',
  },
  {
    slug: 'gsc',
    name: 'GSC',
    shortName: 'GSC',
    tagline: 'Global Synergy Council connecting cross-border & local leaders',
    cadence: 'Monthly Summit + Weekly Pods',
    exclusivity: 'Curated executive membership',
    annualFeeInr: 36000,
    accentColor: '#8C6239',
  },
];

export const TRUST_BADGES = [
  'Top Connector',
  'Cross-Community Bridge',
  'Verified Business',
  'Givers Gain',
] as const;

export const BUSINESS_CATEGORIES = [
  'IT & Software',
  'Printing & Packaging',
  'Architecture & Interiors',
  'Legal & Compliance',
  'Logistics & Supply Chain',
  'Marketing & Branding',
  'Finance & Advisory',
  'Construction & Real Estate',
] as const;

export interface CommunityDTO {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
  rulesJson: {
    cadence: string;
    exclusivity: string;
    annualFeeInr: number;
    allowCrossCommunityReferrals?: boolean;
  };
  chapterCount?: number;
  memberCount?: number;
}

export interface ChapterDTO {
  id: string;
  communityId: string;
  communityName?: string;
  communitySlug?: string;
  name: string;
  city: string;
  meetingDay: string | null;
  memberCount?: number;
}

export interface MemberPublicDTO {
  id: string;
  userId: string;
  chapterId: string;
  chapterName: string;
  communityId: string;
  communityName: string;
  communitySlug: string;
  fullName: string;
  businessName: string;
  category: string;
  city: string;
  services: string[];
  bio: string | null;
  avatarUrl: string | null;
  trustBadges: string[];
  phoneVisibleScope: VisibilityScope;
  emailVisibleScope: VisibilityScope;
  phone: string | null; // null when hidden by visibilityScope
  email: string | null; // null when hidden by visibilityScope
  isContactPhoneVisible: boolean;
  isContactEmailVisible: boolean;
  connectionStatus?: ConnectionStatus | null;
  isFavourite?: boolean;
}

export interface ReferralDTO {
  id: string;
  fromMemberId: string;
  fromMemberName: string;
  fromBusinessName: string;
  toMemberId: string;
  toMemberName: string;
  toBusinessName: string;
  sourceCommunityId: string;
  sourceCommunityName: string;
  targetCommunityId: string;
  targetCommunityName: string;
  isCrossCommunity: boolean;
  prospectName: string;
  prospectContact: string;
  notes: string | null;
  urgency: string;
  status: ReferralStatus;
  tyfcbAmount: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface EventDTO {
  id: string;
  title: string;
  description: string | null;
  location: string;
  startAt: string;
  endAt: string;
  isJointEvent: boolean;
  participatingCommunityIds: string[];
  participatingCommunities?: Array<{ id: string; name: string; slug: string }>;
  rsvpCount?: number;
  hasRsvped?: boolean;
  userRsvpStatus?: string | null;
}

export interface FeedPostDTO {
  id: string;
  authorId: string;
  authorName: string;
  authorBusiness: string;
  authorCommunity: string;
  authorAvatarUrl: string | null;
  imageUrl: string | null;
  caption: string;
  hashtags: string[];
  likes: number;
  likedByMe?: boolean;
  bookmarkedByMe?: boolean;
  commentCount: number;
  createdAt: string;
}

export interface MarketplaceListingDTO {
  id: string;
  authorId: string;
  authorName: string;
  authorBusiness: string;
  authorCommunity: string;
  type: MarketplaceListingType;
  title: string;
  description: string;
  category: string;
  budget: string | null;
  createdAt: string;
}

export interface AuthSessionResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    phone: string;
    email: string | null;
    role: Role;
    isVerified: boolean;
    hasProfile: boolean;
    profile: MemberPublicDTO | null;
  };
}

/**
 * NEXORA Design Tokens — Executive Navy, Warm Gold & Crisp Slate Aesthetic
 */
export const NEXORA_COLORS = {
  background: '#F4F7FB',
  card: '#FFFFFF',
  border: '#E3EAF3',
  primary: '#0F2A52',
  navyDeep: '#091B36',
  navyMid: '#183C73',
  navySoft: '#EBF1FA',
  accent: '#F2B84B',
  accentDark: '#C88D1E',
  accentSoft: '#FFF6E3',
  secondarySurface: '#EDF2F8',
  textPrimary: '#0F223D',
  textSecondary: '#5F6E82',
  textPlaceholder: '#94A3B8',
  mintBg: '#E6F5EC',
  mintText: '#177245',
  roseBg: '#FDECEC',
  roseText: '#B91C1C',
  slateBg: '#EAF0F7',
  slateText: '#3B5270',
  white: '#FFFFFF',
} as const;
