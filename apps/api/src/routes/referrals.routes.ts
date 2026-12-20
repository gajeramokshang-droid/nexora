import { Router, Response } from 'express';
import { z } from 'zod';
import { ReferralStatus } from '@nexora/shared';
import { prisma } from '../lib/prisma';
import { authenticate, AuthenticatedRequest, requireProfile } from '../middleware/auth';
import { emitToUser } from '../lib/socket';
import { paramStr } from '../utils/params';

const router = Router();

const createReferralSchema = z.object({
  toMemberId: z.string().min(1, 'Recipient member is required'),
  prospectName: z.string().min(2, 'Prospect name is required'),
  prospectContact: z.string().min(4, 'Prospect contact is required'),
  notes: z.string().optional(),
  urgency: z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT']).default('NORMAL'),
});

const updateStatusSchema = z.object({
  status: z.nativeEnum(ReferralStatus),
  tyfcbAmount: z.number().nonnegative().optional(),
  note: z.string().optional(),
});

router.post('/', authenticate, requireProfile, async (req: AuthenticatedRequest, res: Response) => {
  const parsed = createReferralSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid referral payload' });
    return;
  }

  const fromMemberId = req.viewer!.memberId!;
  if (fromMemberId === parsed.data.toMemberId) {
    res.status(400).json({ error: 'You cannot refer a prospect to yourself' });
    return;
  }

  const [fromMember, toMember] = await Promise.all([
    prisma.memberProfile.findUniqueOrThrow({
      where: { id: fromMemberId },
      include: { chapter: { include: { community: true } } },
    }),
    prisma.memberProfile.findUnique({
      where: { id: parsed.data.toMemberId },
      include: { chapter: { include: { community: true } } },
    }),
  ]);

  if (!toMember) {
    res.status(404).json({ error: 'Recipient member not found' });
    return;
  }

  const referral = await prisma.referral.create({
    data: {
      fromMemberId: fromMember.id,
      toMemberId: toMember.id,
      sourceCommunityId: fromMember.chapter.communityId,
      targetCommunityId: toMember.chapter.communityId,
      prospectName: parsed.data.prospectName,
      prospectContact: parsed.data.prospectContact,
      notes: parsed.data.notes || null,
      urgency: parsed.data.urgency,
      status: ReferralStatus.PENDING,
    },
  });

  await prisma.referralStatusHistory.create({
    data: {
      referralId: referral.id,
      fromStatus: null,
      toStatus: ReferralStatus.PENDING,
      note: 'Referral submitted',
      changedBy: fromMember.fullName,
    },
  });

  const isCross = fromMember.chapter.communityId !== toMember.chapter.communityId;
  await prisma.notification.create({
    data: {
      userId: toMember.userId,
      title: isCross ? 'New Cross-Community Referral' : 'New Chapter Referral',
      body: `${fromMember.fullName} (${fromMember.chapter.community.name}) referred ${parsed.data.prospectName}.`,
      kind: 'REFERRAL',
    },
  });
  emitToUser(toMember.userId, 'referral:new', { id: referral.id });

  res.status(201).json(referral);
});

router.get('/', authenticate, requireProfile, async (req: AuthenticatedRequest, res: Response) => {
  const memberId = req.viewer!.memberId!;
  const { type, scope } = req.query as Record<string, string | undefined>;

  const whereClause: Record<string, unknown> = {};
  if (type === 'sent') {
    whereClause.fromMemberId = memberId;
  } else if (type === 'received') {
    whereClause.toMemberId = memberId;
  } else {
    whereClause.OR = [{ fromMemberId: memberId }, { toMemberId: memberId }];
  }

  const [referrals, communities] = await Promise.all([
    prisma.referral.findMany({
      where: whereClause,
      include: {
        fromMember: { include: { chapter: { include: { community: true } } } },
        toMember: { include: { chapter: { include: { community: true } } } },
        history: { orderBy: { createdAt: 'desc' } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.community.findMany({ select: { id: true, name: true } }),
  ]);

  const commNameMap = new Map(communities.map((c) => [c.id, c.name]));

  let mapped = referrals.map((r) => {
    const isCrossCommunity = r.sourceCommunityId !== r.targetCommunityId;
    return {
      id: r.id,
      fromMemberId: r.fromMemberId,
      fromMemberName: r.fromMember.fullName,
      fromBusinessName: r.fromMember.businessName,
      toMemberId: r.toMemberId,
      toMemberName: r.toMember.fullName,
      toBusinessName: r.toMember.businessName,
      sourceCommunityId: r.sourceCommunityId,
      sourceCommunityName: commNameMap.get(r.sourceCommunityId) || r.fromMember.chapter.community.name,
      targetCommunityId: r.targetCommunityId,
      targetCommunityName: commNameMap.get(r.targetCommunityId) || r.toMember.chapter.community.name,
      isCrossCommunity,
      prospectName: r.prospectName,
      prospectContact: r.prospectContact,
      notes: r.notes,
      urgency: r.urgency,
      status: r.status,
      tyfcbAmount: r.tyfcbAmount,
      history: r.history,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    };
  });

  if (type === 'cross' || scope === 'cross') {
    mapped = mapped.filter((r) => r.isCrossCommunity);
  } else if (scope === 'intra') {
    mapped = mapped.filter((r) => !r.isCrossCommunity);
  }

  res.json(mapped);
});

router.patch('/:id/status', authenticate, requireProfile, async (req: AuthenticatedRequest, res: Response) => {
  const parsed = updateStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid status update' });
    return;
  }

  if (parsed.data.status === ReferralStatus.CONVERTED && (!parsed.data.tyfcbAmount || parsed.data.tyfcbAmount <= 0)) {
    res.status(400).json({ error: 'TYFCB closed-business value (> 0) is required when marking CONVERTED' });
    return;
  }

  const refId = paramStr(req.params.id);
  const existing = await prisma.referral.findUnique({
    where: { id: refId },
    include: { fromMember: true, toMember: true },
  });

  if (!existing) {
    res.status(404).json({ error: 'Referral not found' });
    return;
  }

  const memberId = req.viewer!.memberId!;
  if (existing.fromMemberId !== memberId && existing.toMemberId !== memberId) {
    res.status(403).json({ error: 'Not authorized to update this referral' });
    return;
  }

  const updated = await prisma.referral.update({
    where: { id: existing.id },
    data: {
      status: parsed.data.status,
      ...(parsed.data.status === ReferralStatus.CONVERTED
        ? { tyfcbAmount: parsed.data.tyfcbAmount }
        : {}),
    },
  });

  const actorName =
    existing.toMemberId === memberId ? existing.toMember.fullName : existing.fromMember.fullName;

  await prisma.referralStatusHistory.create({
    data: {
      referralId: existing.id,
      fromStatus: existing.status,
      toStatus: parsed.data.status,
      note: parsed.data.note || null,
      changedBy: actorName,
    },
  });

  await prisma.notification.create({
    data: {
      userId: existing.fromMember.userId,
      title: `Referral Updated: ${parsed.data.status}`,
      body: `${existing.prospectName} was marked ${parsed.data.status}${
        parsed.data.tyfcbAmount ? ` (TYFCB ₹${parsed.data.tyfcbAmount.toLocaleString('en-IN')})` : ''
      }.`,
      kind: 'REFERRAL',
    },
  });

  res.json(updated);
});

router.get('/analytics', authenticate, requireProfile, async (req: AuthenticatedRequest, res: Response) => {
  const memberId = req.viewer!.memberId!;
  const [myReferrals, allReferrals, communities] = await Promise.all([
    prisma.referral.findMany({
      where: { OR: [{ fromMemberId: memberId }, { toMemberId: memberId }] },
    }),
    prisma.referral.findMany({
      include: {
        fromMember: { include: { chapter: { include: { community: true } } } },
      },
    }),
    prisma.community.findMany({ select: { id: true, name: true } }),
  ]);

  const sent = myReferrals.filter((r) => r.fromMemberId === memberId);
  const received = myReferrals.filter((r) => r.toMemberId === memberId);
  const crossCommunity = myReferrals.filter((r) => r.sourceCommunityId !== r.targetCommunityId);
  const converted = myReferrals.filter((r) => r.status === ReferralStatus.CONVERTED);
  const totalTyfcb = converted.reduce((acc, r) => acc + (r.tyfcbAmount || 0), 0);

  // Leaderboard across all 8 communities
  const leaderMap = new Map<
    string,
    { memberId: string; fullName: string; communityName: string; referralsGiven: number; tyfcbGenerated: number }
  >();

  for (const r of allReferrals) {
    const cur = leaderMap.get(r.fromMemberId) || {
      memberId: r.fromMemberId,
      fullName: r.fromMember.fullName,
      communityName: r.fromMember.chapter.community.name,
      referralsGiven: 0,
      tyfcbGenerated: 0,
    };
    cur.referralsGiven += 1;
    if (r.status === ReferralStatus.CONVERTED && r.tyfcbAmount) {
      cur.tyfcbGenerated += r.tyfcbAmount;
    }
    leaderMap.set(r.fromMemberId, cur);
  }

  const leaderboard = Array.from(leaderMap.values())
    .sort((a, b) => b.tyfcbGenerated - a.tyfcbGenerated || b.referralsGiven - a.referralsGiven)
    .slice(0, 8);

  const commMap = new Map(communities.map((c) => [c.id, c.name]));
  const byCommunity = communities.map((c) => {
    const matching = allReferrals.filter(
      (r) => r.sourceCommunityId === c.id || r.targetCommunityId === c.id
    );
    const closed = matching
      .filter((r) => r.status === ReferralStatus.CONVERTED)
      .reduce((acc, r) => acc + (r.tyfcbAmount || 0), 0);
    return {
      communityId: c.id,
      communityName: commMap.get(c.id) || c.name,
      referralCount: matching.length,
      closedTyfcb: closed,
    };
  });

  res.json({
    sentCount: sent.length,
    receivedCount: received.length,
    crossCommunityCount: crossCommunity.length,
    intraCommunityCount: myReferrals.length - crossCommunity.length,
    convertedCount: converted.length,
    totalTyfcb,
    conversionRate:
      myReferrals.length > 0 ? Math.round((converted.length / myReferrals.length) * 100) : 0,
    leaderboard,
    byCommunity,
  });
});

export default router;
