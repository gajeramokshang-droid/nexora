import { Request, Response, NextFunction } from 'express';
import { Role } from '@nexora/shared';
import { prisma } from '../lib/prisma';
import { verifyAccessToken } from '../utils/jwt';
import { ViewerContext } from '../utils/visibility';

export interface AuthenticatedRequest extends Request {
  viewer?: ViewerContext;
}

export async function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const token = authHeader.slice(7).trim();
  try {
    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        profile: {
          include: {
            chapter: true,
          },
        },
      },
    });

    if (!user) {
      res.status(401).json({ error: 'User account not found' });
      return;
    }

    req.viewer = {
      userId: user.id,
      role: user.role,
      memberId: user.profile?.id ?? null,
      chapterId: user.profile?.chapterId ?? null,
      communityId: user.profile?.chapter.communityId ?? null,
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired access token' });
  }
}

export function requireRole(...allowedRoles: Role[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.viewer) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (!allowedRoles.includes(req.viewer.role as Role)) {
      res.status(403).json({ error: 'Insufficient role permissions' });
      return;
    }
    next();
  };
}

export function requireProfile(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.viewer?.memberId) {
    res.status(403).json({ error: 'Complete profile setup first' });
    return;
  }
  next();
}
