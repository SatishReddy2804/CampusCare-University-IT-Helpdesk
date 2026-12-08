import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { app } from '../src/app';
import { prisma } from '../src/db/prisma';
import { env } from '../src/config/env';

function makeToken(id: string, role: Role) {
  return jwt.sign({ sub: id, role }, env.jwtSecret, { expiresIn: '1h' });
}

describe('CampusCare REST API Security & Endpoints', () => {
  const origQueryRaw = prisma.$queryRaw;
  const origUserFindUnique = prisma.user.findUnique;
  const origIncidentFindUnique = prisma.incident.findUnique;

  beforeEach(() => {
    (prisma as any).$queryRaw = origQueryRaw;
    (prisma.user as any).findUnique = origUserFindUnique;
    (prisma.incident as any).findUnique = origIncidentFindUnique;
  });

  it('GET /api/v1/health returns healthy status', async () => {
    (prisma as any).$queryRaw = async () => [{ '?column?': 1 }];
    const res = await request(app).get('/api/v1/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'healthy');
  });

  it('rejects unauthenticated requests to protected endpoints with 401', async () => {
    const res = await request(app).get('/api/v1/incidents');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('blocks STUDENT role from accessing SLA Risk Center endpoints (403)', async () => {
    (prisma.user as any).findUnique = async () => ({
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

    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
  });

  it('prevents STUDENT from viewing another student incident (403)', async () => {
    (prisma.user as any).findUnique = async () => ({
      id: 'stu-1',
      email: 'student@adityauniversity.edu',
      name: 'Student User',
      role: Role.STUDENT,
      department: 'CSE',
      title: 'Student',
      active: true,
    });

    (prisma.incident as any).findUnique = async () => ({
      id: 'inc-other',
      number: 'INC0099999',
      callerId: 'stu-2',
      comments: [],
    });

    const token = makeToken('stu-1', Role.STUDENT);
    const res = await request(app)
      .get('/api/v1/incidents/inc-other')
      .set('Authorization', `Bearer ${token}`);

    assert.equal(res.status, 403);
  });
});
