import { Router } from 'express';
import { IncidentState, Role } from '@prisma/client';
import { prisma } from '../db/prisma';
import { authenticate, requireRoles } from '../middleware/auth';
import { sendSuccess, sendError } from '../utils/response';
import { recalculateAllServices } from '../engines/campusPulseAggregator';

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * /api/v1/campus-pulse:
 *   get:
 *     summary: Get CampusPulse status for all 6 university IT services
 *     tags: [CampusPulse]
 */
router.get('/', async (_req, res, next) => {
  try {
    const services = await prisma.campusService.findMany({
      orderBy: { order: 'asc' },
    });
    return sendSuccess(res, services);
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const service = await prisma.campusService.findFirst({
      where: {
        OR: [{ id: req.params.id }, { slug: req.params.id }],
      },
    });
    if (!service) return sendError(res, 'Campus service not found', 404);

    const openIncidents =
      req.user!.role === Role.STUDENT
        ? []
        : await prisma.incident.findMany({
            where: {
              campusServiceId: service.id,
              state: { notIn: [IncidentState.RESOLVED, IncidentState.CLOSED, IncidentState.CANCELLED] },
            },
            orderBy: { priority: 'asc' },
            select: {
              id: true,
              number: true,
              shortDescription: true,
              priority: true,
              state: true,
              createdAt: true,
            },
          });

    return sendSuccess(res, { ...service, openIncidents });
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/recalculate',
  requireRoles(Role.AGENT, Role.MANAGER, Role.ADMIN),
  async (_req, res, next) => {
    try {
      const results = await recalculateAllServices();
      return sendSuccess(res, results, 'CampusPulse recalculated');
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
