import { Router } from 'express';
import { z } from 'zod';
import { ConnectionStatus, ReferralStatus } from '@nexora/shared';
import { prisma } from '../lib/prisma';
import { authenticate, AuthenticatedRequest, requireProfile } from '../middleware/auth';
import { paramStr } from '../utils/params';
import { toStringArray } from '../utils/json';

const router = Router();

const createFeedSchema = z.object({
  caption: z.string().min(3, 'Caption is required'),
  imageUrl: z.string().url().optional().or(z.literal('')),
  hashtags: z.array(z.string()).default([]),
});

const contactUsSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email is required'),
  community: z.string().optional(),
  subject: z.string().min(3, 'Subject is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

const jobApplySchema = z.object({
  applicantName: z.string().min(2, 'Applicant name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(8, 'Phone number is required'),
  resumeName: z.string().min(2, 'Resume filename is required'),
  coverNote: z.string().optional(),
});

// Dashboard Home Aggregation
router.get('/dashboard/home', authenticate, async (req: AuthenticatedRequest, res) => {
  const memberId = req.viewer?.memberId;

  const [
    communities,
    events,
    recentFeeds,
    recentReferrals,
    connectionsCount,
    unreadNotifications,
    totalMembers,
    totalReferrals,
    totalEvents,
    allMembers,
    myConnections,
  ] = await Promise.all([
    prisma.community.findMany({
      include: { chapters: { include: { _count: { select: { members: true } } } } },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.event.findMany({
      where: { startAt: { gte: new Date(Date.now() - 24 * 3600 * 1000) } },
      include: { rsvps: true },
      orderBy: { startAt: 'asc' },
      take: 4,
    }),
    prisma.feedPost.findMany({
      include: {
        author: { include: { chapter: { include: { community: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 4,
    }),
    prisma.referral.findMany({
      where: memberId
        ? { OR: [{ fromMemberId: memberId }, { toMemberId: memberId }] }
        : undefined,
      include: {
        fromMember: { include: { chapter: { include: { community: true } } } },
        toMember: { include: { chapter: { include: { community: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 4,
    }),
    memberId
      ? prisma.connection.count({
          where: {
            status: ConnectionStatus.CONNECTED,
            OR: [{ requesterId: memberId }, { addresseeId: memberId }],
          },
        })
      : Promise.resolve(0),
    req.viewer?.userId
      ? prisma.notification.count({ where: { userId: req.viewer.userId, isRead: false } })
      : Promise.resolve(0),
    prisma.memberProfile.count(),
    prisma.referral.count(),
    prisma.event.count(),
    prisma.memberProfile.findMany({
      include: {
        chapter: { include: { community: true } },
        sentReferrals: {
          where: { status: ReferralStatus.CONVERTED },
          select: { tyfcbAmount: true },
        },
        _count: { select: { sentReferrals: true } },
      },
      orderBy: { createdAt: 'asc' },
    }),
    memberId
      ? prisma.connection.findMany({
          where: { OR: [{ requesterId: memberId }, { addresseeId: memberId }] },
        })
      : Promise.resolve([]),
  ]);

  const commMap = new Map(communities.map((c) => [c.id, c]));

  const connectionStatusByPeer = new Map<string, string>();
  for (const conn of myConnections) {
    const peerId = conn.requesterId === memberId ? conn.addresseeId : conn.requesterId;
    connectionStatusByPeer.set(peerId, conn.status);
  }

  const recommendedConnections = allMembers
    .filter((m) => m.id !== memberId)
    .map((m) => ({
      id: m.id,
      fullName: m.fullName,
      businessName: m.businessName,
      category: m.category,
      city: m.city,
      communityName: m.chapter.community.name,
      communitySlug: m.chapter.community.slug,
      avatarUrl: m.avatarUrl,
      trustBadges: toStringArray(m.trustBadges),
      connectionStatus: connectionStatusByPeer.get(m.id) ?? null,
    }))
    .sort((a, b) => {
      const aConnected = a.connectionStatus === ConnectionStatus.CONNECTED ? 1 : 0;
      const bConnected = b.connectionStatus === ConnectionStatus.CONNECTED ? 1 : 0;
      return aConnected - bConnected;
    })
    .slice(0, 8);

  const rankedMembers = [...allMembers]
    .map((m) => ({
      id: m.id,
      fullName: m.fullName,
      businessName: m.businessName,
      category: m.category,
      communityName: m.chapter.community.name,
      avatarUrl: m.avatarUrl,
      referralsCount: m._count.sentReferrals,
      tyfcbTotal: m.sentReferrals.reduce((acc, r) => acc + (r.tyfcbAmount || 0), 0),
    }))
    .sort((a, b) => b.tyfcbTotal - a.tyfcbTotal || b.referralsCount - a.referralsCount);

  const featuredMember = rankedMembers[0] ?? null;

  const myReferralCount = memberId
    ? await prisma.referral.count({
        where: { OR: [{ fromMemberId: memberId }, { toMemberId: memberId }] },
      })
    : 0;

  const tyfcbSum = memberId
    ? await prisma.referral.aggregate({
        where: {
          status: ReferralStatus.CONVERTED,
          OR: [{ fromMemberId: memberId }, { toMemberId: memberId }],
        },
        _sum: { tyfcbAmount: true },
      })
    : { _sum: { tyfcbAmount: 0 } };

  res.json({
    kpis: {
      connections: connectionsCount,
      events: events.length,
      referrals: myReferralCount,
      communities: communities.length,
      tyfcbTotal: tyfcbSum._sum.tyfcbAmount || 0,
      totalMembers,
      totalReferrals,
      totalEvents,
    },
    unreadNotifications,
    recommendedConnections,
    featuredMember,
    communities: communities.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      rulesJson: c.rulesJson,
      memberCount: c.chapters.reduce((a, ch) => a + ch._count.members, 0),
    })),
    upcomingEvents: events.map((e) => ({
      id: e.id,
      title: e.title,
      location: e.location,
      startAt: e.startAt,
      endAt: e.endAt,
      isJointEvent: e.isJointEvent,
      rsvpCount: e.rsvps.length,
      hasRsvped: memberId ? e.rsvps.some((r) => r.memberId === memberId && r.status === 'GOING') : false,
      participatingCommunities: toStringArray(e.participatingCommunityIds)
        .map((id) => commMap.get(id)?.name)
        .filter(Boolean),
    })),
    recentActivity: [
      ...recentReferrals.map((r) => ({
        id: `ref-${r.id}`,
        kind: 'REFERRAL',
        title: `${r.fromMember.fullName} (${r.fromMember.chapter.community.name}) → ${r.toMember.fullName} (${r.toMember.chapter.community.name})`,
        subtitle: `Prospect: ${r.prospectName} • ${r.status}`,
        createdAt: r.createdAt,
      })),
      ...recentFeeds.map((f) => ({
        id: `feed-${f.id}`,
        kind: 'FEED',
        title: `${f.author.fullName} (${f.author.chapter.community.name})`,
        subtitle: f.caption,
        createdAt: f.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6),
  });
});

// Feeds (Instagram-style vertical feed)
router.get('/feeds', authenticate, async (req: AuthenticatedRequest, res) => {
  const memberId = req.viewer?.memberId;
  const posts = await prisma.feedPost.findMany({
    include: {
      author: { include: { chapter: { include: { community: true } } } },
      feedLikes: memberId ? { where: { memberId } } : false,
      bookmarks: memberId ? { where: { memberId } } : false,
      _count: { select: { comments: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json(
    posts.map((p) => ({
      id: p.id,
      authorId: p.authorId,
      authorName: p.author.fullName,
      authorBusiness: p.author.businessName,
      authorCommunity: p.author.chapter.community.name,
      authorAvatarUrl: p.author.avatarUrl,
      imageUrl: p.imageUrl,
      caption: p.caption,
      hashtags: toStringArray(p.hashtags),
      likes: p.likes,
      likedByMe: Array.isArray(p.feedLikes) ? p.feedLikes.length > 0 : false,
      bookmarkedByMe: Array.isArray(p.bookmarks) ? p.bookmarks.length > 0 : false,
      commentCount: p._count.comments,
      createdAt: p.createdAt,
    }))
  );
});

router.post('/feeds', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const parsed = createFeedSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid feed post' });
    return;
  }

  const created = await prisma.feedPost.create({
    data: {
      authorId: req.viewer!.memberId!,
      caption: parsed.data.caption,
      imageUrl: parsed.data.imageUrl || null,
      hashtags: parsed.data.hashtags,
    },
  });
  res.status(201).json({ ...created, hashtags: toStringArray(created.hashtags) });
});

router.post('/feeds/:id/like', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const postId = paramStr(req.params.id);
  const memberId = req.viewer!.memberId!;

  const existing = await prisma.feedLike.findUnique({
    where: { postId_memberId: { postId, memberId } },
  });

  if (existing) {
    await prisma.feedLike.delete({ where: { id: existing.id } });
    const post = await prisma.feedPost.update({
      where: { id: postId },
      data: { likes: { decrement: 1 } },
    });
    res.json({ liked: false, likes: Math.max(0, post.likes) });
    return;
  }

  await prisma.feedLike.create({ data: { postId, memberId } });
  const post = await prisma.feedPost.update({
    where: { id: postId },
    data: { likes: { increment: 1 } },
  });
  res.json({ liked: true, likes: post.likes });
});

router.post('/feeds/:id/bookmark', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const postId = paramStr(req.params.id);
  const memberId = req.viewer!.memberId!;

  const existing = await prisma.feedBookmark.findUnique({
    where: { postId_memberId: { postId, memberId } },
  });

  if (existing) {
    await prisma.feedBookmark.delete({ where: { id: existing.id } });
    res.json({ bookmarked: false });
    return;
  }

  await prisma.feedBookmark.create({ data: { postId, memberId } });
  res.json({ bookmarked: true });
});

router.get('/feeds/:id/comments', authenticate, async (req, res) => {
  const postId = paramStr(req.params.id);
  const comments = await prisma.feedComment.findMany({
    where: { postId },
    include: { member: { include: { chapter: { include: { community: true } } } } },
    orderBy: { createdAt: 'asc' },
  });
  res.json(
    comments.map((c) => ({
      id: c.id,
      content: c.content,
      authorName: c.member.fullName,
      authorCommunity: c.member.chapter.community.name,
      createdAt: c.createdAt,
    }))
  );
});

router.post('/feeds/:id/comment', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const content = req.body?.content;
  if (!content || typeof content !== 'string' || !content.trim()) {
    res.status(400).json({ error: 'Comment content is required' });
    return;
  }

  const postId = paramStr(req.params.id);
  const comment = await prisma.feedComment.create({
    data: {
      postId,
      memberId: req.viewer!.memberId!,
      content: content.trim(),
    },
    include: { member: { include: { chapter: { include: { community: true } } } } },
  });

  res.status(201).json({
    id: comment.id,
    content: comment.content,
    authorName: comment.member.fullName,
    authorCommunity: comment.member.chapter.community.name,
    createdAt: comment.createdAt,
  });
});

// Drawer Content Routes
router.get('/gallery', authenticate, async (_req, res) => {
  const albums = await prisma.galleryAlbum.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(albums);
});

router.get('/blogs', authenticate, async (_req, res) => {
  const blogs = await prisma.blogPost.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(blogs);
});

router.get('/networking-tips', authenticate, async (_req, res) => {
  const tips = await prisma.networkingTip.findMany({ orderBy: { createdAt: 'asc' } });
  res.json(tips.map((t) => ({ ...t, steps: toStringArray(t.steps) })));
});

router.get('/member-experiences', authenticate, async (_req, res) => {
  const items = await prisma.memberExperience.findMany({
    include: { member: { include: { chapter: { include: { community: true } } } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(
    items.map((x) => ({
      id: x.id,
      headline: x.headline,
      story: x.story,
      dealValue: x.dealValue,
      partnerCommunity: x.partnerCommunity,
      rating: x.rating,
      memberName: x.member.fullName,
      businessName: x.member.businessName,
      homeCommunity: x.member.chapter.community.name,
      createdAt: x.createdAt,
    }))
  );
});

router.post('/contact-us', async (req, res) => {
  const parsed = contactUsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid inquiry' });
    return;
  }

  const inquiry = await prisma.contactInquiry.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      community: parsed.data.community || null,
      subject: parsed.data.subject,
      message: parsed.data.message,
    },
  });
  res.status(201).json(inquiry);
});

router.get('/careers', authenticate, async (_req, res) => {
  const jobs = await prisma.jobPosting.findMany({
    include: { _count: { select: { applications: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(
    jobs.map((j) => ({
      ...j,
      applicationCount: j._count.applications,
    }))
  );
});

router.post('/careers/:id/apply', authenticate, async (req, res) => {
  const parsed = jobApplySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid application' });
    return;
  }

  const jobId = paramStr(req.params.id);
  const job = await prisma.jobPosting.findUnique({ where: { id: jobId } });
  if (!job) {
    res.status(404).json({ error: 'Job posting not found' });
    return;
  }

  const app = await prisma.jobApplication.create({
    data: {
      jobId: job.id,
      applicantName: parsed.data.applicantName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      resumeName: parsed.data.resumeName,
      coverNote: parsed.data.coverNote || null,
    },
  });
  res.status(201).json(app);
});

// Profile Extras: Membership, Invoices, Mentorship, Notifications
router.get('/profile/membership', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const memberId = req.viewer!.memberId!;
  const [memberships, invoices] = await Promise.all([
    prisma.membership.findMany({ where: { memberId }, orderBy: { createdAt: 'desc' } }),
    prisma.invoice.findMany({ where: { memberId }, orderBy: { issuedAt: 'desc' } }),
  ]);
  res.json({ memberships, invoices });
});

router.get('/profile/mentorship', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const memberId = req.viewer!.memberId!;
  const mentorBadges = new Set(['Top Connector', 'Givers Gain', 'Cross-Community Bridge']);
  const [candidateMentors, requests] = await Promise.all([
    prisma.memberProfile.findMany({
      where: {
        id: { not: memberId },
      },
      include: { chapter: { include: { community: true } } },
    }),
    prisma.mentorshipRequest.findMany({
      where: { OR: [{ menteeId: memberId }, { mentorId: memberId }] },
      include: {
        mentor: { include: { chapter: { include: { community: true } } } },
        mentee: { include: { chapter: { include: { community: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const mentors = candidateMentors
    .filter((m) => toStringArray(m.trustBadges).some((badge) => mentorBadges.has(badge)))
    .slice(0, 10);

  res.json({
    mentors: mentors.map((m) => ({
      id: m.id,
      fullName: m.fullName,
      businessName: m.businessName,
      category: m.category,
      communityName: m.chapter.community.name,
      trustBadges: toStringArray(m.trustBadges),
    })),
    requests: requests.map((r) => ({
      id: r.id,
      topic: r.topic,
      message: r.message,
      status: r.status,
      mentorName: r.mentor.fullName,
      mentorCommunity: r.mentor.chapter.community.name,
      menteeName: r.mentee.fullName,
      createdAt: r.createdAt,
    })),
  });
});

router.post('/profile/mentorship', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const { mentorId, topic, message } = req.body || {};
  if (!mentorId || !topic || !message) {
    res.status(400).json({ error: 'mentorId, topic, and message are required' });
    return;
  }

  const created = await prisma.mentorshipRequest.create({
    data: {
      mentorId,
      menteeId: req.viewer!.memberId!,
      topic,
      message,
    },
  });
  res.status(201).json(created);
});

router.get('/notifications', authenticate, async (req: AuthenticatedRequest, res) => {
  const notifications = await prisma.notification.findMany({
    where: { userId: req.viewer!.userId },
    orderBy: { createdAt: 'desc' },
    take: 30,
  });
  res.json(notifications);
});

router.patch('/notifications/:id/read', authenticate, async (req: AuthenticatedRequest, res) => {
  const id = paramStr(req.params.id);
  const updated = await prisma.notification.updateMany({
    where: { id, userId: req.viewer!.userId },
    data: { isRead: true },
  });
  res.json({ updated: updated.count });
});

export default router;
