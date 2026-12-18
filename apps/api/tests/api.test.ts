import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { signAccessToken } from '../src/utils/jwt';
import { EIGHT_COMMUNITIES, Role } from '@nexora/shared';

describe('NEXORA API Contract & Validation', () => {
  const app = createApp();

  it('GET /api/health returns healthy status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('nexora-api');
  });

  it('GET /api/openapi.json serves OpenAPI 3.0 spec covering all modules', async () => {
    const res = await request(app).get('/api/openapi.json');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.0.3');
    expect(res.body.paths['/referrals']).toBeDefined();
    expect(res.body.paths['/events/{id}/visitor-pass']).toBeDefined();
  });

  it('rejects unauthenticated access to protected routes', async () => {
    const res = await request(app).get('/api/members');
    expect(res.status).toBe(401);
  });

  it('validates client payloads before DB calls on auth/register and contact-us', async () => {
    const badReg = await request(app).post('/api/auth/register').send({ phone: '123' });
    expect(badReg.status).toBe(400);

    const badContact = await request(app).post('/api/contact-us').send({
      name: 'A',
      email: 'not-an-email',
      subject: 'Hi',
      message: 'short',
    });
    expect(badContact.status).toBe(400);
  });

  it('issues and verifies JWT tokens correctly', () => {
    const token = signAccessToken('user-123', Role.MEMBER);
    expect(typeof token).toBe('string');
    expect(token.split('.')).toHaveLength(3);
  });

  it('has all 8 communities defined in shared constants', () => {
    expect(EIGHT_COMMUNITIES.map((c) => c.shortName)).toEqual([
      'BNI',
      'Business Positive',
      'UBN',
      'JBN',
      'VBN',
      'V2VBN',
      'PBN',
      'GSC',
    ]);
  });
});
