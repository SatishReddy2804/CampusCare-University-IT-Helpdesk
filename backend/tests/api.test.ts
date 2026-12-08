import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';

vi.mock('../src/db/prisma', () => {
  return {
    prisma: {
      $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
      user: {
        findUnique: vi.fn(),
      },
      campusService: {
        findMany: vi.fn().mockResolvedValue([]),
      },
      incident: {
        findUnique: vi.fn(),
        count: vi.fn().mockResolvedValue(0),
      },
      slaRiskConfig: {
        findFirst: vi.fn().mockResolvedValue(null),
      },
    },
  };
});

import { app } from '../src/app';
import { prisma } from '../src/db/prisma';
import { env } from '../src/config/env';

function makeToken(id: string, role: Role) {
  return jwt.sign({ sub: id, role }, env.jwtSecret, { expiresIn: '1h' });
}

describe('CampusCare REST API Security & Endpoints', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('GET /api/v1/health returns healthy status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('healthy');
  });

  it('rejects unauthenticated requests to protected endpoints with 401', async () => {
    const res = await request(app).get('/api/v1/incidents');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('blocks STUDENT role from accessing SLA Risk Center endpoints (403)', async () => {
    (prisma.user.findUnique as any).mockResolvedValue({
      id: 'stu-1',
      email: 'student@adityauniversity.edu',
      name: 'Student User',
      role: Role.STUDENT,
      department: 'CSE',
      title: 'Student',
      active: true,
    });

    const token = makeToken('stu-1', Role.STUDENT);
    const res = await request(app)
      .get('/api/v1/sla-risk/summary')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('prevents STUDENT from viewing another student incident (403)', async () => {
    (prisma.user.findUnique as any).mockResolvedValue({
      id: 'stu-1',
      email: 'student@adityauniversity.edu',
      name: 'Student User',
      role: Role.STUDENT,
      department: 'CSE',
      title: 'Student',
      active: true,
    });

    (prisma.incident.findUnique as any).mockResolvedValue({
      id: 'inc-other',
      number: 'INC0099999',
      callerId: 'stu-2',
      comments: [],
    });

    const token = makeToken('stu-1', Role.STUDENT);
    const res = await request(app)
      .get('/api/v1/incidents/inc-other')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });
});
