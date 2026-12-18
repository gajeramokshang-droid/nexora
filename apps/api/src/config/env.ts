import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  databaseUrl: process.env.DATABASE_URL || 'postgresql://nexora:nexora_dev_password@localhost:5432/nexora?schema=public',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'nexora-dev-access-secret-2026',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'nexora-dev-refresh-secret-2026',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '4h',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  otpTtlSeconds: Number(process.env.OTP_TTL_SECONDS || 300),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  nodeEnv: process.env.NODE_ENV || 'development',
};
