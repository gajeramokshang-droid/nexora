import { Router } from 'express';
import { z } from 'zod';
import { ConnectionStatus } from '@nexora/shared';
import { prisma } from '../lib/prisma';
import { authenticate, AuthenticatedRequest, requireProfile } from '../middleware/auth';
import { sanitizeMemberProfile } from '../utils/visibility';
import { emitToUser } from '../lib/socket';
import { paramStr } from '../utils/params';

const router = Router();

const requestConnSchema = z.object({
  targetMemberId: z.string().min(1, 'targetMemberId is required'),
});

const respondConnSchema = z.object({
  status: z.enum(['CONNECTED', 'DECLINED']),
});

const meetingSchema = z.object({
  inviteeId: z.string().min(1, 'Invitee is required'),
  scheduledAt: z.string().min(4, 'Meeting date/time is required'),
  mode: z.enum(['COFFEE', 'VIDEO', 'OFFICE']).default('COFFEE'),
  location: z.string().min(2, 'Location or video link is required'),
  agenda: z.string().optional(),
});

router.get('/connections', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const memberId = req.viewer!.memberId!;
  const connections = await prisma.connection.findMany({
    where: {
      OR: [{ requesterId: memberId }, { addresseeId: memberId }],
    },
    include: {
      requester: {
        include: {
          user: { select: { phone: true, email: true } },
          chapter: { include: { community: { select: { id: true, name: true, slug: true } } } },
        },
      },
      addressee: {
        include: {
          user: { select: { phone: true, email: true } },
          chapter: { include: { community: { select: { id: true, name: true, slug: true } } } },
        },
      },
    },
    orderBy: { updatedAt: 'desc' },
  });

  res.json(
    connections.map((c) => {
      const isRequester = c.requesterId === memberId;
      const peer = isRequester ? c.addressee : c.requester;
      return {
        id: c.id,
        status: c.status,
        direction: isRequester ? 'OUTGOING' : 'INCOMING',
        peer: sanitizeMemberProfile(peer, req.viewer!, {
          connectionStatus: c.status as ConnectionStatus,
        }),
        createdAt: c.createdAt,
      };
    })
  );
});

router.post('/connections/request', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const parsed = requestConnSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid connection request' });
    return;
  }

  const requesterId = req.viewer!.memberId!;
  const addresseeId = parsed.data.targetMemberId;

  if (requesterId === addresseeId) {
    res.status(400).json({ error: 'Cannot connect with yourself' });
    return;
  }

  const existing = await prisma.connection.findFirst({
    where: {
      OR: [
        { requesterId, addresseeId },
        { requesterId: addresseeId, addresseeId: requesterId },
      ],
    },
  });

  if (existing) {
    res.json(existing);
    return;
  }

  const conn = await prisma.connection.create({
    data: { requesterId, addresseeId, status: ConnectionStatus.REQUESTED },
    include: { addressee: true, requester: true },
  });

  await prisma.notification.create({
    data: {
      userId: conn.addressee.userId,
      title: 'New Connection Request',
      body: `${conn.requester.fullName} (${conn.requester.businessName}) wants to connect on NEXORA.`,
      kind: 'CONNECTION',
    },
  });
  emitToUser(conn.addressee.userId, 'notification:new', { type: 'CONNECTION', id: conn.id });

  res.status(201).json(conn);
});

router.patch('/connections/:id/respond', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const parsed = respondConnSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid status' });
    return;
  }

  const connId = paramStr(req.params.id);
  const conn = await prisma.connection.findUnique({ where: { id: connId } });
  if (!conn) {
    res.status(404).json({ error: 'Connection request not found' });
    return;
  }

  if (conn.addresseeId !== req.viewer!.memberId && conn.requesterId !== req.viewer!.memberId) {
    res.status(403).json({ error: 'Not authorized to update this connection' });
    return;
  }

  const updated = await prisma.connection.update({
    where: { id: conn.id },
    data: { status: parsed.data.status },
  });
  res.json(updated);
});

router.get('/meetings/one-to-one', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const memberId = req.viewer!.memberId!;
  const meetings = await prisma.oneToOneMeeting.findMany({
    where: {
      OR: [{ requesterId: memberId }, { inviteeId: memberId }],
    },
    include: {
      requester: { include: { chapter: { include: { community: true } } } },
      invitee: { include: { chapter: { include: { community: true } } } },
    },
    orderBy: { scheduledAt: 'asc' },
  });

  res.json(
    meetings.map((m) => ({
      id: m.id,
      scheduledAt: m.scheduledAt,
      mode: m.mode,
      location: m.location,
      agenda: m.agenda,
      status: m.status,
      isRequester: m.requesterId === memberId,
      peerName: m.requesterId === memberId ? m.invitee.fullName : m.requester.fullName,
      peerBusiness: m.requesterId === memberId ? m.invitee.businessName : m.requester.businessName,
      peerCommunity:
        m.requesterId === memberId
          ? m.invitee.chapter.community.name
          : m.requester.chapter.community.name,
    }))
  );
});

router.post('/meetings/one-to-one', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const parsed = meetingSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid 1-to-1 meeting payload' });
    return;
  }

  const scheduledDate = new Date(parsed.data.scheduledAt);
  if (Number.isNaN(scheduledDate.getTime())) {
    res.status(400).json({ error: 'Invalid meeting date/time format' });
    return;
  }

  const meeting = await prisma.oneToOneMeeting.create({
    data: {
      requesterId: req.viewer!.memberId!,
      inviteeId: parsed.data.inviteeId,
      scheduledAt: scheduledDate,
      mode: parsed.data.mode,
      location: parsed.data.location,
      agenda: parsed.data.agenda || null,
      status: 'REQUESTED',
    },
    include: { invitee: true, requester: true },
  });

  await prisma.notification.create({
    data: {
      userId: meeting.invitee.userId,
      title: '1-to-1 Meeting Invitation',
      body: `${meeting.requester.fullName} requested a ${meeting.mode} 1-to-1 at ${meeting.location}.`,
      kind: 'MEETING',
    },
  });

  res.status(201).json(meeting);
});

router.get('/power-teams', authenticate, async (_req, res) => {
  const teams = await prisma.powerTeam.findMany({
    include: {
      members: {
        include: {
          member: {
            include: {
              chapter: { include: { community: { select: { id: true, name: true, slug: true } } } },
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json(
    teams.map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      industry: t.industry,
      isCrossCommunity: t.isCrossCommunity,
      members: t.members.map((pm) => ({
        id: pm.member.id,
        fullName: pm.member.fullName,
        businessName: pm.member.businessName,
        category: pm.member.category,
        communityName: pm.member.chapter.community.name,
        roleInTeam: pm.roleInTeam,
      })),
    }))
  );
});

router.post('/power-teams/:id/join', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const memberId = req.viewer!.memberId!;
  const powerTeamId = paramStr(req.params.id);
  const me = await prisma.memberProfile.findUniqueOrThrow({ where: { id: memberId } });

  const existing = await prisma.powerTeamMember.findUnique({
    where: { powerTeamId_memberId: { powerTeamId, memberId } },
  });

  if (existing) {
    res.json({ joined: true, message: 'Already a member of this Power Team' });
    return;
  }

  await prisma.powerTeamMember.create({
    data: {
      powerTeamId,
      memberId,
      roleInTeam: me.category,
    },
  });

  res.status(201).json({ joined: true });
});

export default router;
