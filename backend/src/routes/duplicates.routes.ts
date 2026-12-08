import { Router } from 'express';
import { Role } from '@prisma/client';
import { prisma } from '../db/prisma';
import { authenticate, requireRoles } from '../middleware/auth';
import { sendSuccess } from '../utils/response';

const router = Router();
router.use(authenticate);

router.get('/', requireRoles(Role.AGENT, Role.MANAGER, Role.ADMIN), async (_req, res, next) => {
  try {
    const links = await prisma.duplicateIncidentLink.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        masterIncident: {
          select: {
            id: true,
            number: true,
            shortDescription: true,
            category: true,
            subcategory: true,
            location: true,
            state: true,
            priority: true,
            dupCount: true,
            campusService: { select: { name: true } },
          },
        },
        duplicateIncident: {
          select: {
            id: true,
            number: true,
            shortDescription: true,
            category: true,
            subcategory: true,
            location: true,
            state: true,
            priority: true,
            createdAt: true,
            caller: { select: { name: true } },
          },
        },
      },
    });

    const masterIncidents = await prisma.incident.findMany({
      where: { isMaster: true },
      orderBy: { dupCount: 'desc' },
      include: {
        campusService: { select: { name: true } },
        masterLinks: {
          include: {
            duplicateIncident: {
              select: { id: true, number: true, shortDescription: true, state: true, createdAt: true },
            },
          },
        },
      },
    });

    return sendSuccess(res, { links, masterIncidents });
  } catch (err) {
    return next(err);
  }
});

router.get('/incident/:id', requireRoles(Role.AGENT, Role.MANAGER, Role.ADMIN), async (req, res, next) => {
  try {
    const links = await prisma.duplicateIncidentLink.findMany({
      where: {
        OR: [{ masterIncidentId: String(req.params.id) }, { duplicateIncidentId: String(req.params.id) }],
      },
      include: {
        masterIncident: { select: { id: true, number: true, shortDescription: true, state: true } },
        duplicateIncident: { select: { id: true, number: true, shortDescription: true, state: true } },
      },
    });
    return sendSuccess(res, links);
  } catch (err) {
    return next(err);
  }
});

export default router;
