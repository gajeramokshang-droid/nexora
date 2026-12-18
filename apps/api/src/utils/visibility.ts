import { Role, VisibilityScope, ConnectionStatus, MemberPublicDTO } from '@nexora/shared';
import { toStringArray } from './json';

export interface ViewerContext {
  userId: string;
  role: Role | string;
  chapterId?: string | null;
  communityId?: string | null;
  memberId?: string | null;
}

export interface RawMemberWithRelations {
  id: string;
  userId: string;
  chapterId: string;
  fullName: string;
  businessName: string;
  category: string;
  city: string;
  services: unknown;
  bio: string | null;
  avatarUrl: string | null;
  phoneVisibleScope: VisibilityScope | string;
  emailVisibleScope: VisibilityScope | string;
  trustBadges: unknown;
  user: {
    phone: string;
    email: string | null;
  };
  chapter: {
    id: string;
    name: string;
    communityId: string;
    community: {
      id: string;
      name: string;
      slug: string;
    };
  };
}

export function isFieldVisibleToViewer(
  scope: VisibilityScope | string,
  target: { userId: string; chapterId: string; communityId: string },
  viewer: ViewerContext | null
): boolean {
  if (!viewer) return false;
  if (viewer.userId === target.userId) return true;
  if (viewer.role === Role.SUPER_ADMIN) return true;

  switch (scope) {
    case VisibilityScope.ALL_COMMUNITIES:
      return true;
    case VisibilityScope.HOME_COMMUNITY:
      return Boolean(viewer.communityId && viewer.communityId === target.communityId);
    case VisibilityScope.HOME_CHAPTER:
      return Boolean(viewer.chapterId && viewer.chapterId === target.chapterId);
    default:
      return false;
  }
}

export function sanitizeMemberProfile(
  raw: RawMemberWithRelations,
  viewer: ViewerContext | null,
  extras?: {
    connectionStatus?: ConnectionStatus | null;
    isFavourite?: boolean;
  }
): MemberPublicDTO {
  const targetMeta = {
    userId: raw.userId,
    chapterId: raw.chapterId,
    communityId: raw.chapter.communityId,
  };

  const canSeePhone = isFieldVisibleToViewer(raw.phoneVisibleScope, targetMeta, viewer);
  const canSeeEmail = isFieldVisibleToViewer(raw.emailVisibleScope, targetMeta, viewer);

  return {
    id: raw.id,
    userId: raw.userId,
    chapterId: raw.chapterId,
    chapterName: raw.chapter.name,
    communityId: raw.chapter.community.id,
    communityName: raw.chapter.community.name,
    communitySlug: raw.chapter.community.slug,
    fullName: raw.fullName,
    businessName: raw.businessName,
    category: raw.category,
    city: raw.city,
    services: toStringArray(raw.services),
    bio: raw.bio,
    avatarUrl: raw.avatarUrl,
    trustBadges: toStringArray(raw.trustBadges),
    phoneVisibleScope: raw.phoneVisibleScope as VisibilityScope,
    emailVisibleScope: raw.emailVisibleScope as VisibilityScope,
    phone: canSeePhone ? raw.user.phone : null,
    email: canSeeEmail ? raw.user.email : null,
    isContactPhoneVisible: canSeePhone,
    isContactEmailVisible: canSeeEmail,
    connectionStatus: extras?.connectionStatus ?? null,
    isFavourite: extras?.isFavourite ?? false,
  };
}
