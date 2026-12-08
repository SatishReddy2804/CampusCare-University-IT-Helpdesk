import { Router } from 'express';
import { z } from 'zod';
import { Role } from '@prisma/client';
import { prisma } from '../db/prisma';
import { authenticate, requireRoles } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { sendSuccess, sendError } from '../utils/response';

const router = Router();
router.use(authenticate);

const updateRoleSchema = z.object({
  role: z.nativeEnum(Role),
  active: z.boolean().optional(),
});

const updateRiskConfigSchema = z.object({
  slaWeight: z.number().min(0).max(1),
  priorityWeight: z.number().min(0).max(1),
  workloadWeight: z.number().min(0).max(1),
  lowMax: z.number().int().min(10).max(60),
  mediumMax: z.number().int().min(30).max(80),
  highMax: z.number().int().min(50).max(95),
  duplicateThreshold: z.number().int().min(40).max(95),
  evalIntervalMinutes: z.number().int().min(5).max(120),
});

// Agents list for assignment dropdowns (accessible to Agents, Managers, Admins)
router.get('/agents', requireRoles(Role.AGENT, Role.MANAGER, Role.ADMIN), async (_req, res, next) => {
  try {
    const agents = await prisma.user.findMany({
      where: { role: { in: [Role.AGENT, Role.MANAGER, Role.ADMIN] }, active: true },
      select: { id: true, name: true, email: true, role: true, department: true },
      orderBy: { name: 'asc' },
    });
    return sendSuccess(res, agents);
  } catch (err) {
    return next(err);
  }
});

router.get('/users', requireRoles(Role.ADMIN, Role.MANAGER), async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        title: true,
        active: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
    });
    return sendSuccess(res, users);
  } catch (err) {
    return next(err);
  }
});

router.patch(
  '/users/:id/role',
  requireRoles(Role.ADMIN),
  validateBody(updateRoleSchema),
  async (req, res, next) => {
    try {
      const user = await prisma.user.update({
        where: { id: String(req.params.id) },
        data: req.body,
        select: { id: true, email: true, name: true, role: true, active: true },
      });
      return sendSuccess(res, user, 'User updated');
    } catch (err) {
      return next(err);
    }
  }
);

router.get('/risk-config', requireRoles(Role.ADMIN, Role.MANAGER), async (_req, res, next) => {
  try {
    const cfg = await prisma.slaRiskConfig.findFirst({ where: { active: true } });
    return sendSuccess(res, cfg);
  } catch (err) {
    return next(err);
  }
});

router.patch(
  '/risk-config',
  requireRoles(Role.ADMIN),
  validateBody(updateRiskConfigSchema),
  async (req, res, next) => {
    try {
      const sum = Number((req.body.slaWeight + req.body.priorityWeight + req.body.workloadWeight).toFixed(2));
      if (Math.abs(sum - 1.0) > 0.01) {
        return sendError(res, 'SLA, priority, and workload weights must sum to 1.0', 400);
      }

      const existing = await prisma.slaRiskConfig.findFirst({ where: { active: true } });
      const updated = existing
        ? await prisma.slaRiskConfig.update({ where: { id: existing.id }, data: req.body })
        : await prisma.slaRiskConfig.create({
            data: { name: 'Default CampusCare Risk Policy', active: true, ...req.body },
          });

      return sendSuccess(res, updated, 'SLA Risk & Duplicate configuration updated');
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
