import { Router } from 'express';
import { z } from 'zod';
import { Role } from '@nexora/shared';
import { prisma } from '../lib/prisma';
import { authenticate, AuthenticatedRequest, requireProfile, requireRole } from '../middleware/auth';
import { emitToConversation } from '../lib/socket';
import { paramStr } from '../utils/params';

const router = Router();

const sendMessageSchema = z.object({
  content: z.string().min(1, 'Message cannot be empty'),
});

const createIdeaSchema = z.object({
  title: z.string().min(4, 'Idea title is required'),
  summary: z.string().min(10, 'Idea summary is required'),
  topic: z.string().min(2, 'Topic is required'),
  seeking: z.string().optional(),
});

router.get('/conversations', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const memberId = req.viewer!.memberId!;
  const conversations = await prisma.conversation.findMany({
    where: {
      OR: [
        { participantAId: memberId },
        { participantBId: memberId },
        { kind: { in: ['CHAPTER', 'IDEA_ROOM'] } },
      ],
    },
    include: {
      participantA: { include: { chapter: { include: { community: true } } } },
      participantB: { include: { chapter: { include: { community: true } } } },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: { sender: true },
      },
    },
    orderBy: { updatedAt: 'desc' },
  });

  res.json(
    conversations.map((c) => {
      const peer =
        c.kind === 'DIRECT'
          ? c.participantAId === memberId
            ? c.participantB
            : c.participantA
          : null;
      const lastMsg = c.messages[0] ?? null;
      return {
        id: c.id,
        kind: c.kind,
        title: peer ? `${peer.fullName} (${peer.chapter.community.name})` : c.title || 'Community Room',
        peerId: peer?.id ?? null,
        peerBusiness: peer?.businessName ?? null,
        lastMessage: lastMsg?.content ?? null,
        lastMessageAt: lastMsg?.createdAt ?? c.updatedAt,
        lastSenderName: lastMsg?.sender.fullName ?? null,
      };
    })
  );
});

router.post('/conversations/direct', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const targetMemberId = req.body?.targetMemberId;
  if (!targetMemberId || typeof targetMemberId !== 'string') {
    res.status(400).json({ error: 'targetMemberId is required' });
    return;
  }

  const memberId = req.viewer!.memberId!;
  let convo = await prisma.conversation.findFirst({
    where: {
      kind: 'DIRECT',
      OR: [
        { participantAId: memberId, participantBId: targetMemberId },
        { participantAId: targetMemberId, participantBId: memberId },
      ],
    },
  });

  if (!convo) {
    convo = await prisma.conversation.create({
      data: {
        kind: 'DIRECT',
        participantAId: memberId,
        participantBId: targetMemberId,
      },
    });
  }

  res.json(convo);
});

router.get('/conversations/:id/messages', authenticate, requireProfile, async (req, res) => {
  const conversationId = paramStr(req.params.id);
  const messages = await prisma.message.findMany({
    where: { conversationId },
    include: {
      sender: { include: { chapter: { include: { community: true } } } },
    },
    orderBy: { createdAt: 'asc' },
  });

  res.json(
    messages.map((m) => ({
      id: m.id,
      conversationId: m.conversationId,
      senderId: m.senderId,
      senderName: m.sender.fullName,
      senderCommunity: m.sender.chapter.community.name,
      content: m.content,
      createdAt: m.createdAt,
    }))
  );
});

router.post('/conversations/:id/messages', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const parsed = sendMessageSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Message is required' });
    return;
  }

  const conversationId = paramStr(req.params.id);
  const msg = await prisma.message.create({
    data: {
      conversationId,
      senderId: req.viewer!.memberId!,
      content: parsed.data.content.trim(),
    },
    include: {
      sender: { include: { chapter: { include: { community: true } } } },
    },
  });

  await prisma.conversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  });

  const dto = {
    id: msg.id,
    conversationId: msg.conversationId,
    senderId: msg.senderId,
    senderName: msg.sender.fullName,
    senderCommunity: msg.sender.chapter.community.name,
    content: msg.content,
    createdAt: msg.createdAt,
  };

  emitToConversation(conversationId, 'chat:message', dto);
  res.status(201).json(dto);
});

router.get('/announcements', authenticate, async (req, res) => {
  const communityId = req.query.communityId as string | undefined;
  const announcements = await prisma.announcement.findMany({
    where: communityId
      ? { OR: [{ communityId: null }, { communityId }] }
      : undefined,
    orderBy: [{ pinned: 'desc' }, { createdAt: 'desc' }],
  });
  res.json(announcements);
});

router.post(
  '/announcements',
  authenticate,
  requireRole(Role.SUPER_ADMIN, Role.COMMUNITY_ADMIN, Role.CHAPTER_HEAD),
  async (req: AuthenticatedRequest, res) => {
    const title = req.body?.title;
    const body = req.body?.body;
    if (!title || !body) {
      res.status(400).json({ error: 'Title and body are required' });
      return;
    }

    const me = req.viewer?.memberId
      ? await prisma.memberProfile.findUnique({ where: { id: req.viewer.memberId } })
      : null;

    const item = await prisma.announcement.create({
      data: {
        communityId: req.body.communityId || null,
        title,
        body,
        authorName: me?.fullName || 'Community Leadership',
        pinned: Boolean(req.body.pinned),
      },
    });
    res.status(201).json(item);
  }
);

router.get('/ideas', authenticate, async (_req, res) => {
  const ideas = await prisma.ideaPost.findMany({
    include: {
      author: { include: { chapter: { include: { community: true } } } },
      replies: {
        include: {
          author: { include: { chapter: { include: { community: true } } } },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json(
    ideas.map((idea) => ({
      id: idea.id,
      title: idea.title,
      summary: idea.summary,
      topic: idea.topic,
      seeking: idea.seeking,
      authorId: idea.authorId,
      authorName: idea.author.fullName,
      authorBusiness: idea.author.businessName,
      authorCommunity: idea.author.chapter.community.name,
      createdAt: idea.createdAt,
      replies: idea.replies.map((r) => ({
        id: r.id,
        content: r.content,
        authorName: r.author.fullName,
        authorCommunity: r.author.chapter.community.name,
        createdAt: r.createdAt,
      })),
    }))
  );
});

router.post('/ideas', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const parsed = createIdeaSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid idea submission' });
    return;
  }

  const created = await prisma.ideaPost.create({
    data: {
      authorId: req.viewer!.memberId!,
      title: parsed.data.title,
      summary: parsed.data.summary,
      topic: parsed.data.topic,
      seeking: parsed.data.seeking || null,
    },
  });
  res.status(201).json(created);
});

router.post('/ideas/:id/reply', authenticate, requireProfile, async (req: AuthenticatedRequest, res) => {
  const content = req.body?.content;
  if (!content || typeof content !== 'string' || !content.trim()) {
    res.status(400).json({ error: 'Reply content is required' });
    return;
  }

  const ideaId = paramStr(req.params.id);
  const reply = await prisma.ideaReply.create({
    data: {
      ideaId,
      authorId: req.viewer!.memberId!,
      content: content.trim(),
    },
  });
  res.status(201).json(reply);
});

export default router;
