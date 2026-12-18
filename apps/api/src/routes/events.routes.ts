import { Router } from 'express';
import { z } from 'zod';
import crypto from 'crypto';
import { Role } from '@nexora/shared';
import { prisma } from '../lib/prisma';
import { authenticate, AuthenticatedRequest, requireProfile, requireRole } from '../middleware/auth';
import { paramStr } from '../utils/params';
import { toStringArray } from '../utils/json';

const router = Router();

const createEventSchema = z.object({
  title: z.string().min(3, 'Event title is required'),
  description: z.string().optional(),
  location: z.string().min(3, 'Location is required'),
  startAt: z.string().min(4, 'Start date/time is required'),
  endAt: z.string().min(4, 'End date/time is required'),
  isJointEvent: z.boolean().default(false),
  participatingCommunityIds: z.array(z.string()).default([]),
});

const visitorPassSchema = z.object({
  visitorName: z.string().min(2, 'Visitor name is required'),
  visitorPhone: z.string().min(8, 'Visitor phone is required'),
  visitorEmail: z.string().email().optional().or(z.literal('')),
  visitorBusiness: z.string().optional(),
});

router.get('/', authenticate, async (req: AuthenticatedRequest, res) => {
  const jointOnly = req.query.jointOnly === 'true';
  const [events, communities] = await Promise.all([
    prisma.event.findMany({
      where: jointOnly ? { isJointEvent: true } : undefined,
      include: {
        rsvps: true,
        visitorPasses: true,
        attendanceLogs: true,
      },
      orderBy: { startAt: 'asc' },
    }),
    prisma.community.findMany({ select: { id: true, name: true, slug: true } }),
  ]);

  const commMap = new Map(communities.map((c) => [c.id, c]));
  const memberId = req.viewer?.memberId;

  res.json(
    events.map((e) => {
      const myRsvp = memberId ? e.rsvps.find((r) => r.memberId === memberId) : null;
      return {
        id: e.id,
        title: e.title,
        description: e.description,
        location: e.location,
        startAt: e.startAt,
        endAt: e.endAt,
        isJointEvent: e.isJointEvent,
        participatingCommunityIds: toStringArray(e.participatingCommunityIds),
        participatingCommunities: toStringArray(e.participatingCommunityIds)
          .map((id) => commMap.get(id))
          .filter(Boolean),
        rsvpCount: e.rsvps.filter((r) => r.status === 'GOING').length,
        hasRsvped: Boolean(myRsvp && myRsvp.status === 'GOING'),
        userRsvpStatus: myRsvp?.status ?? null,
        userTicketCode: myRsvp?.ticketCode ?? null,
        checkedIn: memberId ? e.attendanceLogs.some((a) => a.memberId === memberId) : false,
      };
    })
  );
});

router.get('/:id', authenticate, async (req: AuthenticatedRequest, res) => {
  const eventId = paramStr(req.params.id);
  const [event, communities] = await Promise.all([
    prisma.event.findUnique({
      where: { id: eventId },
      include: {
        rsvps: { include: { member: true } },
        visitorPasses: { where: { invitedById: req.viewer?.memberId || '__none__' } },
        attendanceLogs: true,
      },
    }),
    prisma.community.findMany({ select: { id: true, name: true, slug: true } }),
  ]);

  if (!event) {
    res.status(404).json({ error: 'Event not found' });
    return;
  }

  const commMap = new Map(communities.map((c) => [c.id, c]));
  const memberId = req.viewer?.memberId;
  const myRsvp = memberId ? event.rsvps.find((r) => r.memberId === memberId) : null;

  res.json({
    ...event,
    participatingCommunityIds: toStringArray(event.participatingCommunityIds),
    participatingCommunities: toStringArray(event.participatingCommunityIds)
      .map((id) => commMap.get(id))
      .filter(Boolean),
    rsvpCount: event.rsvps.filter((r) => r.status === 'GOING').length,
    hasRsvped: Boolean(myRsvp && myRsvp.status === 'GOING'),
    userTicketCode: myRsvp?.ticketCode ?? null,
    checkedIn: memberId ? event.attendanceLogs.some((a) => a.memberId === memberId) : false,
  });
});

router.post(
  '/',
  authenticate,
  requireRole(Role.SUPER_ADMIN, Role.COMMUNITY_ADMIN, Role.CHAPTER_HEAD),
  async (req, res) => {
    const parsed = createEventSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid event data' });
      return;
    }

    const event = await prisma.event.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description || null,
        location: parsed.data.location,
        startAt: new Date(parsed.data.startAt),
        endAt: new Date(parsed.data.endAt),
        isJointEvent: parsed.data.isJointEvent,
        participatingCommunityIds: parsed.data.participatingCommunityIds,
      },
    });
    res.status(201).json({
      ...event,
      participatingCommunityIds: toStringArray(event.participatingCommunityIds),
    });
  }
);

router.post('/:id/rsvp', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const memberId = req.viewer!.memberId!;
  const eventId = paramStr(req.params.id);
  const status = (req.body?.status as string) || 'GOING';

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) {
    res.status(404).json({ error: 'Event not found' });
    return;
  }

  const ticketCode = `NX-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const rsvp = await prisma.eventRsvp.upsert({
    where: { eventId_memberId: { eventId, memberId } },
    update: { status },
    create: { eventId, memberId, status, ticketCode },
  });

  res.json(rsvp);
});

router.post('/:id/visitor-pass', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const parsed = visitorPassSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid visitor details' });
    return;
  }

  const eventId = paramStr(req.params.id);
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) {
    res.status(404).json({ error: 'Event not found' });
    return;
  }

  const qrToken = `NX-VIS-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const pass = await prisma.visitorPass.create({
    data: {
      eventId: event.id,
      invitedById: req.viewer!.memberId!,
      visitorName: parsed.data.visitorName,
      visitorPhone: parsed.data.visitorPhone,
      visitorEmail: parsed.data.visitorEmail || null,
      visitorBusiness: parsed.data.visitorBusiness || null,
      qrToken,
    },
  });

  res.status(201).json({
    ...pass,
    inviteUrl: `https://nexora.app/visitor/${pass.qrToken}`,
  });
});

router.post('/:id/check-in', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const eventId = paramStr(req.params.id);
  const qrToken = typeof req.body?.qrToken === 'string' ? req.body.qrToken.trim() : null;

  if (qrToken && qrToken.startsWith('NX-VIS-')) {
    const pass = await prisma.visitorPass.findUnique({ where: { qrToken } });
    if (!pass || pass.eventId !== eventId) {
      res.status(404).json({ error: 'Invalid visitor QR token for this event' });
      return;
    }
    const updatedPass = await prisma.visitorPass.update({
      where: { id: pass.id },
      data: { checkedInAt: new Date() },
    });
    res.json({ kind: 'VISITOR', checkedIn: true, pass: updatedPass });
    return;
  }

  const memberId = req.viewer!.memberId!;
  const log = await prisma.attendanceLog.upsert({
    where: { eventId_memberId: { eventId, memberId } },
    update: { checkedInAt: new Date(), method: qrToken ? 'QR' : 'MANUAL' },
    create: { eventId, memberId, method: qrToken ? 'QR' : 'MANUAL' },
  });

  res.json({ kind: 'MEMBER', checkedIn: true, log });
});

export default router;
