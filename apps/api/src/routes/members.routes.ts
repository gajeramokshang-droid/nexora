import { Router } from 'express';
import { z } from 'zod';
import { VisibilityScope } from '@nexora/shared';
import { prisma } from '../lib/prisma';
import { authenticate, AuthenticatedRequest, requireProfile } from '../middleware/auth';
import { sanitizeMemberProfile } from '../utils/visibility';
import { paramStr } from '../utils/params';

const router = Router();

const updateMeSchema = z.object({
  fullName: z.string().min(2).optional(),
  businessName: z.string().min(2).optional(),
  category: z.string().min(2).optional(),
  city: z.string().min(2).optional(),
  services: z.array(z.string().min(1)).optional(),
  bio: z.string().nullable().optional(),
  phoneVisibleScope: z.nativeEnum(VisibilityScope).optional(),
  emailVisibleScope: z.nativeEnum(VisibilityScope).optional(),
});

async function buildMemberMetaMaps(viewerMemberId?: string | null) {
  if (!viewerMemberId) {
    return {
      connectionByTarget: new Map<string, string>(),
      favouriteSet: new Set<string>(),
    };
  }

  const [connections, favourites] = await Promise.all([
    prisma.connection.findMany({
      where: {
        OR: [{ requesterId: viewerMemberId }, { addresseeId: viewerMemberId }],
      },
    }),
    prisma.favouriteMember.findMany({
      where: { ownerId: viewerMemberId },
    }),
  ]);

  const connectionByTarget = new Map<string, string>();
  for (const c of connections) {
    const otherId = c.requesterId === viewerMemberId ? c.addresseeId : c.requesterId;
    connectionByTarget.set(otherId, c.status);
  }

  const favouriteSet = new Set(favourites.map((f) => f.targetId));
  return { connectionByTarget, favouriteSet };
}

router.get('/', authenticate, async (req: AuthenticatedRequest, res) => {
  const { communityId, category, city, q, service, nonCompete } = req.query as Record<
    string,
    string | undefined
  >;

  let excludeCategory: string | undefined;
  if (nonCompete === 'true' && req.viewer?.memberId) {
    const me = await prisma.memberProfile.findUnique({ where: { id: req.viewer.memberId } });
    excludeCategory = me?.category;
  }

  const members = await prisma.memberProfile.findMany({
    where: {
      ...(communityId && communityId !== 'ALL'
        ? {
            chapter: {
              OR: [{ communityId }, { community: { slug: communityId } }],
            },
          }
        : {}),
      ...(category && category !== 'ALL' ? { category } : {}),
      ...(excludeCategory ? { NOT: { category: excludeCategory } } : {}),
      ...(city && city !== 'ALL'
        ? { city: { contains: city, mode: 'insensitive' } }
        : {}),
      ...(service
        ? { services: { has: service } }
        : {}),
      ...(q
        ? {
            OR: [
              { fullName: { contains: q, mode: 'insensitive' } },
              { businessName: { contains: q, mode: 'insensitive' } },
              { category: { contains: q, mode: 'insensitive' } },
              { city: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: {
      user: { select: { phone: true, email: true } },
      chapter: { include: { community: { select: { id: true, name: true, slug: true } } } },
    },
    orderBy: { fullName: 'asc' },
  });

  const { connectionByTarget, favouriteSet } = await buildMemberMetaMaps(req.viewer?.memberId);

  res.json(
    members.map((m) =>
      sanitizeMemberProfile(m, req.viewer ?? null, {
        connectionStatus: (connectionByTarget.get(m.id) as never) ?? null,
        isFavourite: favouriteSet.has(m.id),
      })
    )
  );
});

router.get('/contacts/discover', authenticate, async (req: AuthenticatedRequest, res) => {
  const { q, communityId } = req.query as Record<string, string | undefined>;

  const members = await prisma.memberProfile.findMany({
    where: {
      ...(communityId && communityId !== 'ALL'
        ? {
            chapter: {
              OR: [{ communityId }, { community: { slug: communityId } }],
            },
          }
        : {}),
      ...(q
        ? {
            OR: [
              { fullName: { contains: q, mode: 'insensitive' } },
              { businessName: { contains: q, mode: 'insensitive' } },
              { category: { contains: q, mode: 'insensitive' } },
              { city: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: {
      user: { select: { phone: true, email: true } },
      chapter: { include: { community: { select: { id: true, name: true, slug: true } } } },
    },
    orderBy: { fullName: 'asc' },
  });

  res.json(members.map((m) => sanitizeMemberProfile(m, req.viewer ?? null)));
});

router.get('/:id', authenticate, async (req: AuthenticatedRequest, res) => {
  const id = paramStr(req.params.id);
  const member = await prisma.memberProfile.findUnique({
    where: { id },
    include: {
      user: { select: { phone: true, email: true } },
      chapter: { include: { community: { select: { id: true, name: true, slug: true } } } },
    },
  });

  if (!member) {
    res.status(404).json({ error: 'Member not found' });
    return;
  }

  const { connectionByTarget, favouriteSet } = await buildMemberMetaMaps(req.viewer?.memberId);

  res.json(
    sanitizeMemberProfile(member, req.viewer ?? null, {
      connectionStatus: (connectionByTarget.get(member.id) as never) ?? null,
      isFavourite: favouriteSet.has(member.id),
    })
  );
});

router.patch('/me', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const parsed = updateMeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile update' });
    return;
  }

  const updated = await prisma.memberProfile.update({
    where: { id: req.viewer!.memberId! },
    data: parsed.data,
    include: {
      user: { select: { phone: true, email: true } },
      chapter: { include: { community: { select: { id: true, name: true, slug: true } } } },
    },
  });

  res.json(sanitizeMemberProfile(updated, req.viewer!));
});

router.post('/:id/favourite', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const ownerId = req.viewer!.memberId!;
  const targetId = paramStr(req.params.id);

  const existing = await prisma.favouriteMember.findUnique({
    where: { ownerId_targetId: { ownerId, targetId } },
  });

  if (existing) {
    await prisma.favouriteMember.delete({ where: { id: existing.id } });
    res.json({ isFavourite: false });
    return;
  }

  await prisma.favouriteMember.create({ data: { ownerId, targetId } });
  res.json({ isFavourite: true });
});

export default router;
