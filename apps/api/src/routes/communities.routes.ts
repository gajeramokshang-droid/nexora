import { Router } from 'express';
import { z } from 'zod';
import { Role } from '@nexora/shared';
import { prisma } from '../lib/prisma';
import { authenticate, AuthenticatedRequest, requireRole } from '../middleware/auth';
import { paramStr } from '../utils/params';

const router = Router();

router.get('/', async (_req, res) => {
  const communities = await prisma.community.findMany({
    include: {
      chapters: {
        include: {
          _count: { select: { members: true } },
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  });

  res.json(
    communities.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      logoUrl: c.logoUrl,
      rulesJson: c.rulesJson,
      chapterCount: c.chapters.length,
      memberCount: c.chapters.reduce((acc, ch) => acc + ch._count.members, 0),
    }))
  );
});

router.get('/:slug', async (req, res) => {
  const slug = paramStr(req.params.slug);
  const community = await prisma.community.findFirst({
    where: {
      OR: [{ slug }, { id: slug }],
    },
    include: {
      chapters: {
        include: {
          _count: { select: { members: true } },
        },
      },
    },
  });

  if (!community) {
    res.status(404).json({ error: 'Community not found' });
    return;
  }

  res.json({
    id: community.id,
    slug: community.slug,
    name: community.name,
    description: community.description,
    logoUrl: community.logoUrl,
    rulesJson: community.rulesJson,
    chapters: community.chapters.map((ch) => ({
      id: ch.id,
      communityId: ch.communityId,
      name: ch.name,
      city: ch.city,
      meetingDay: ch.meetingDay,
      memberCount: ch._count.members,
    })),
  });
});

router.get('/:id/chapters', async (req, res) => {
  const id = paramStr(req.params.id);
  const chapters = await prisma.chapter.findMany({
    where: {
      OR: [{ communityId: id }, { community: { slug: id } }],
    },
    include: {
      community: { select: { id: true, name: true, slug: true } },
      _count: { select: { members: true } },
    },
    orderBy: { name: 'asc' },
  });

  res.json(
    chapters.map((ch) => ({
      id: ch.id,
      communityId: ch.communityId,
      communityName: ch.community.name,
      communitySlug: ch.community.slug,
      name: ch.name,
      city: ch.city,
      meetingDay: ch.meetingDay,
      memberCount: ch._count.members,
    }))
  );
});

const rulesPatchSchema = z.object({
  cadence: z.string().min(2).optional(),
  exclusivity: z.string().min(2).optional(),
  annualFeeInr: z.number().nonnegative().optional(),
  allowCrossCommunityReferrals: z.boolean().optional(),
});

router.patch(
  '/:id/rules',
  authenticate,
  requireRole(Role.SUPER_ADMIN, Role.COMMUNITY_ADMIN),
  async (req: AuthenticatedRequest, res) => {
    const parsed = rulesPatchSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid rules payload' });
      return;
    }

    const id = paramStr(req.params.id);
    const community = await prisma.community.findUnique({ where: { id } });
    if (!community) {
      res.status(404).json({ error: 'Community not found' });
      return;
    }

    if (
      req.viewer?.role === Role.COMMUNITY_ADMIN &&
      req.viewer.communityId !== community.id
    ) {
      res.status(403).json({ error: 'Community admins can only configure their own community' });
      return;
    }

    const currentRules = (community.rulesJson as Record<string, unknown>) || {};
    const updated = await prisma.community.update({
      where: { id: community.id },
      data: {
        rulesJson: {
          ...currentRules,
          ...parsed.data,
        },
      },
    });

    res.json(updated);
  }
);

export default router;
