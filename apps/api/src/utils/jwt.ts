import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export interface JwtPayload {
  sub: string;
  role: string;
  type: 'access' | 'refresh';
}

export function signAccessToken(userId: string, role: string): string {
  return jwt.sign(
    { sub: userId, role, type: 'access' } satisfies JwtPayload,
    env.jwtAccessSecret,
    { expiresIn: env.jwtAccessExpiresIn as SignOptions['expiresIn'] }
  );
}

export function signRefreshToken(userId: string, role: string): string {
  return jwt.sign(
    { sub: userId, role, type: 'refresh' } satisfies JwtPayload,
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpiresIn as SignOptions['expiresIn'] }
  );
}

export function verifyAccessToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, env.jwtAccessSecret) as JwtPayload;
  if (decoded.type !== 'access') {
    throw new Error('Invalid access token type');
  }
  return decoded;
}

export function verifyRefreshToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, env.jwtRefreshSecret) as JwtPayload;
  if (decoded.type !== 'refresh') {
    throw new Error('Invalid refresh token type');
  }
  return decoded;
}
