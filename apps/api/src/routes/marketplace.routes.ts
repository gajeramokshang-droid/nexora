import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, AuthenticatedRequest, requireProfile } from '../middleware/auth';
import { paramStr } from '../utils/params';

const router = Router();

const createListingSchema = z.object({
  type: z.enum(['PRODUCT', 'SERVICE', 'REQUIREMENT']),
  title: z.string().min(3, 'Title is required'),
  description: z.string().min(10, 'Description is required (at least 10 characters)'),
  category: z.string().min(2, 'Category is required'),
  budget: z.string().optional(),
});

router.get('/', authenticate, async (req, res) => {
  const { type, category, q } = req.query as Record<string, string | undefined>;
  const listings = await prisma.marketplaceListing.findMany({
    where: {
      ...(type && type !== 'ALL' ? { type } : {}),
      ...(category && category !== 'ALL' ? { category } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { description: { contains: q, mode: 'insensitive' } },
              { category: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: {
      author: {
        include: {
          chapter: { include: { community: { select: { name: true, slug: true } } } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json(
    listings.map((l) => ({
      id: l.id,
      authorId: l.authorId,
      authorName: l.author.fullName,
      authorBusiness: l.author.businessName,
      authorCommunity: l.author.chapter.community.name,
      type: l.type,
      title: l.title,
      description: l.description,
      category: l.category,
      budget: l.budget,
      createdAt: l.createdAt,
    }))
  );
});

router.get('/:id', authenticate, async (req, res) => {
  const id = paramStr(req.params.id);
  const item = await prisma.marketplaceListing.findUnique({
    where: { id },
    include: {
      author: {
        include: {
          chapter: { include: { community: { select: { id: true, name: true, slug: true } } } },
        },
      },
    },
  });

  if (!item) {
    res.status(404).json({ error: 'Marketplace listing not found' });
    return;
  }

  res.json({
    id: item.id,
    authorId: item.authorId,
    authorName: item.author.fullName,
    authorBusiness: item.author.businessName,
    authorCommunity: item.author.chapter.community.name,
    authorCity: item.author.city,
    type: item.type,
    title: item.title,
    description: item.description,
    category: item.category,
    budget: item.budget,
    createdAt: item.createdAt,
  });
});

router.post('/', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const parsed = createListingSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid listing data' });
    return;
  }

  const created = await prisma.marketplaceListing.create({
    data: {
      authorId: req.viewer!.memberId!,
      type: parsed.data.type,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      budget: parsed.data.budget || null,
    },
  });

  res.status(201).json(created);
});

export default router;
