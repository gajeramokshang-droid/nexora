import { describe, expect, it } from 'vitest';
import { Role, VisibilityScope } from '@nexora/shared';
import {
  isFieldVisibleToViewer,
  sanitizeMemberProfile,
  RawMemberWithRelations,
} from '../src/utils/visibility';

const sampleTarget: RawMemberWithRelations = {
  id: 'member-target',
  userId: 'user-target',
  chapterId: 'ch-bni-1',
  fullName: 'Priya Sharma',
  businessName: 'Sharma PrintWorks',
  category: 'Printing & Packaging',
  city: 'Mumbai',
  services: ['Luxury Rigid Boxes'],
  bio: 'Packaging partner',
  avatarUrl: null,
  phoneVisibleScope: VisibilityScope.HOME_CHAPTER,
  emailVisibleScope: VisibilityScope.HOME_COMMUNITY,
  trustBadges: ['Verified Business'],
  user: {
    phone: '+919876500001',
    email: 'priya@printworks.in',
  },
  chapter: {
    id: 'ch-bni-1',
    name: 'BNI Mumbai Central',
    communityId: 'comm-bni',
    community: {
      id: 'comm-bni',
      name: 'BNI',
      slug: 'bni',
    },
  },
};

describe('Privacy VisibilityScope Enforcement', () => {
  it('always reveals phone and email to the profile owner and SUPER_ADMIN', () => {
    const selfSanitized = sanitizeMemberProfile(sampleTarget, {
      userId: 'user-target',
      role: Role.MEMBER,
      chapterId: 'ch-bni-1',
      communityId: 'comm-bni',
    });
    expect(selfSanitized.phone).toBe('+919876500001');
    expect(selfSanitized.email).toBe('priya@printworks.in');

    const adminSanitized = sanitizeMemberProfile(sampleTarget, {
      userId: 'user-admin',
      role: Role.SUPER_ADMIN,
      chapterId: 'ch-gsc-1',
      communityId: 'comm-gsc',
    });
    expect(adminSanitized.phone).toBe('+919876500001');
    expect(adminSanitized.email).toBe('priya@printworks.in');
  });

  it('reveals HOME_CHAPTER phone only to same-chapter viewer', () => {
    const sameChapter = sanitizeMemberProfile(sampleTarget, {
      userId: 'user-2',
      role: Role.MEMBER,
      chapterId: 'ch-bni-1',
      communityId: 'comm-bni',
    });
    expect(sameChapter.phone).toBe('+919876500001');
    expect(sameChapter.isContactPhoneVisible).toBe(true);

    const otherChapterSameCommunity = sanitizeMemberProfile(sampleTarget, {
      userId: 'user-3',
      role: Role.MEMBER,
      chapterId: 'ch-bni-2',
      communityId: 'comm-bni',
    });
    expect(otherChapterSameCommunity.phone).toBeNull();
    expect(otherChapterSameCommunity.isContactPhoneVisible).toBe(false);
    expect(otherChapterSameCommunity.email).toBe('priya@printworks.in');
    expect(otherChapterSameCommunity.isContactEmailVisible).toBe(true);
  });

  it('hides HOME_CHAPTER and HOME_COMMUNITY fields from cross-community viewers', () => {
    const crossViewer = sanitizeMemberProfile(sampleTarget, {
      userId: 'user-ubn',
      role: Role.MEMBER,
      chapterId: 'ch-ubn-1',
      communityId: 'comm-ubn',
    });
    expect(crossViewer.phone).toBeNull();
    expect(crossViewer.email).toBeNull();
    expect(crossViewer.isContactPhoneVisible).toBe(false);
    expect(crossViewer.isContactEmailVisible).toBe(false);
  });

  it('reveals ALL_COMMUNITIES fields to any authenticated viewer across the 8 communities', () => {
    expect(
      isFieldVisibleToViewer(
        VisibilityScope.ALL_COMMUNITIES,
        { userId: 'u1', chapterId: 'c1', communityId: 'comm-bni' },
        { userId: 'u2', role: Role.MEMBER, chapterId: 'c9', communityId: 'comm-gsc' }
      )
    ).toBe(true);
  });
});
