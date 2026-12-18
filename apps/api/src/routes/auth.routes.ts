import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { Role, VisibilityScope } from '@nexora/shared';
import { prisma } from '../lib/prisma';
import { env } from '../config/env';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { sanitizeMemberProfile } from '../utils/visibility';

const router = Router();

const sendOtpSchema = z.object({
  target: z.string().min(4, 'Phone or email is required'),
});

const registerSchema = z.object({
  phone: z.string().min(8, 'Valid phone number is required'),
  email: z.string().email('Valid email is required').optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters').optional(),
  homeCommunitySlug: z.string().min(1, 'Home community is required').optional(),
});

const loginSchema = z.object({
  identifier: z.string().min(4, 'Phone or email is required'),
  password: z.string().optional(),
});

const verifyOtpSchema = z.object({
  target: z.string().min(4, 'Target phone or email is required'),
  code: z.string().length(6, '6-digit OTP is required'),
});

const profileSetupSchema = z.object({
  communityId: z.string().optional(),
  chapterId: z.string().optional(),
  fullName: z.string().min(2, 'Full name is required'),
  businessName: z.string().min(2, 'Business name is required'),
  category: z.string().min(2, 'Category is required'),
  city: z.string().min(2, 'City is required'),
  services: z.array(z.string().min(1)).min(1, 'At least one service is required'),
  bio: z.string().optional(),
  phoneVisibleScope: z.nativeEnum(VisibilityScope).default(VisibilityScope.HOME_COMMUNITY),
  emailVisibleScope: z.nativeEnum(VisibilityScope).default(VisibilityScope.HOME_COMMUNITY),
});

async function issueSessionForUser(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: {
      profile: {
        include: {
          user: { select: { phone: true, email: true } },
          chapter: { include: { community: true } },
        },
      },
    },
  });

  const accessToken = signAccessToken(user.id, user.role);
  const refreshToken = signRefreshToken(user.id, user.role);

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000),
    },
  });

  const sanitizedProfile = user.profile
    ? sanitizeMemberProfile(user.profile, {
        userId: user.id,
        role: user.role,
        chapterId: user.profile.chapterId,
        communityId: user.profile.chapter.communityId,
        memberId: user.profile.id,
      })
    : null;

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      phone: user.phone,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      hasProfile: Boolean(user.profile),
      profile: sanitizedProfile,
    },
  };
}

async function createAndDeliverOtp(target: string, userId?: string) {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = new Date(Date.now() + env.otpTtlSeconds * 1000);
  await prisma.otpCode.create({
    data: {
      userId: userId ?? null,
      target: target.trim().toLowerCase(),
      code,
      expiresAt,
    },
  });
  if (env.nodeEnv !== 'production') {
    console.log(`[NEXORA OTP] Target=${target} Code=${code}`);
  }
  return code;
}

router.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data' });
    return;
  }

  const phone = parsed.data.phone.trim();
  const email = parsed.data.email?.trim().toLowerCase() || null;

  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ phone }, ...(email ? [{ email }] : [])],
    },
  });

  if (existing) {
    res.status(409).json({ error: 'Account already exists with this phone or email' });
    return;
  }

  const passwordHash = parsed.data.password
    ? await bcrypt.hash(parsed.data.password, 10)
    : null;

  const user = await prisma.user.create({
    data: {
      phone,
      email,
      passwordHash,
      role: Role.MEMBER,
      isVerified: false,
    },
  });

  const code = await createAndDeliverOtp(phone, user.id);

  res.status(201).json({
    message: 'Account created. Verify the 6-digit OTP sent to your phone.',
    userId: user.id,
    target: phone,
    homeCommunitySlug: parsed.data.homeCommunitySlug || null,
    ...(env.nodeEnv !== 'production' ? { devOtp: code } : {}),
  });
});

router.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid login payload' });
    return;
  }

  const identifier = parsed.data.identifier.trim();
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ phone: identifier }, { email: identifier.toLowerCase() }],
    },
  });

  if (!user) {
    res.status(404).json({ error: 'No account found for this phone or email' });
    return;
  }

  if (parsed.data.password && user.passwordHash) {
    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Incorrect password' });
      return;
    }
    const session = await issueSessionForUser(user.id);
    res.json(session);
    return;
  }

  const target = user.phone || identifier;
  const code = await createAndDeliverOtp(target, user.id);
  res.json({
    otpRequired: true,
    target,
    message: '6-digit OTP sent.',
    ...(env.nodeEnv !== 'production' ? { devOtp: code } : {}),
  });
});

router.post('/send-otp', async (req, res) => {
  const parsed = sendOtpSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid target' });
    return;
  }

  const target = parsed.data.target.trim();
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ phone: target }, { email: target.toLowerCase() }],
    },
  });

  const code = await createAndDeliverOtp(target, user?.id);
  res.json({
    message: 'OTP sent successfully',
    target,
    expiresInSeconds: env.otpTtlSeconds,
    ...(env.nodeEnv !== 'production' ? { devOtp: code } : {}),
  });
});

router.post('/verify-otp', async (req, res) => {
  const parsed = verifyOtpSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid OTP payload' });
    return;
  }

  const target = parsed.data.target.trim().toLowerCase();
  const otp = await prisma.otpCode.findFirst({
    where: {
      target,
      code: parsed.data.code,
      consumed: false,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!otp) {
    res.status(400).json({ error: 'Invalid or expired OTP code' });
    return;
  }

  await prisma.otpCode.update({
    where: { id: otp.id },
    data: { consumed: true },
  });

  let user = otp.userId
    ? await prisma.user.findUnique({ where: { id: otp.userId } })
    : await prisma.user.findFirst({
        where: { OR: [{ phone: parsed.data.target.trim() }, { email: target }] },
      });

  if (!user) {
    res.status(404).json({ error: 'User not found for OTP verification' });
    return;
  }

  if (!user.isVerified) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true },
    });
  }

  const session = await issueSessionForUser(user.id);
  res.json(session);
});

router.post('/refresh', async (req, res) => {
  const refreshToken = req.body?.refreshToken;
  if (!refreshToken || typeof refreshToken !== 'string') {
    res.status(400).json({ error: 'refreshToken is required' });
    return;
  }

  try {
    const payload = verifyRefreshToken(refreshToken);
    const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
    if (!stored || stored.revoked || stored.expiresAt < new Date()) {
      res.status(401).json({ error: 'Refresh token revoked or expired' });
      return;
    }

    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revoked: true },
    });

    const session = await issueSessionForUser(payload.sub);
    res.json(session);
  } catch {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

router.post('/profile-setup', authenticate, async (req: AuthenticatedRequest, res) => {
  const parsed = profileSetupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile setup' });
    return;
  }

  let chapterId = parsed.data.chapterId;
  if (!chapterId) {
    const chapter = await prisma.chapter.findFirst({
      where: parsed.data.communityId ? { communityId: parsed.data.communityId } : undefined,
      orderBy: { name: 'asc' },
    });
    if (!chapter) {
      res.status(400).json({ error: 'No chapter found for the selected community' });
      return;
    }
    chapterId = chapter.id;
  }

  const userId = req.viewer!.userId;
  const existingProfile = await prisma.memberProfile.findUnique({ where: { userId } });

  if (existingProfile) {
    await prisma.memberProfile.update({
      where: { id: existingProfile.id },
      data: {
        chapterId,
        fullName: parsed.data.fullName,
        businessName: parsed.data.businessName,
        category: parsed.data.category,
        city: parsed.data.city,
        services: parsed.data.services,
        bio: parsed.data.bio ?? existingProfile.bio,
        phoneVisibleScope: parsed.data.phoneVisibleScope,
        emailVisibleScope: parsed.data.emailVisibleScope,
      },
    });
  } else {
    await prisma.memberProfile.create({
      data: {
        userId,
        chapterId,
        fullName: parsed.data.fullName,
        businessName: parsed.data.businessName,
        category: parsed.data.category,
        city: parsed.data.city,
        services: parsed.data.services,
        bio: parsed.data.bio || null,
        avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(parsed.data.fullName)}&background=EFECE6&color=111111&bold=true`,
        phoneVisibleScope: parsed.data.phoneVisibleScope,
        emailVisibleScope: parsed.data.emailVisibleScope,
        trustBadges: ['Verified Business'],
      },
    });
  }

  const session = await issueSessionForUser(userId);
  res.json(session);
});

router.get('/me', authenticate, async (req: AuthenticatedRequest, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.viewer!.userId },
    include: {
      profile: {
        include: {
          user: { select: { phone: true, email: true } },
          chapter: { include: { community: true } },
        },
      },
    },
  });

  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.json({
    id: user.id,
    phone: user.phone,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
    hasProfile: Boolean(user.profile),
    profile: user.profile ? sanitizeMemberProfile(user.profile, req.viewer!) : null,
  });
});

export default router;
