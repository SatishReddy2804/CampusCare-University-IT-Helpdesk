import { Router } from 'express';
import { z } from 'zod';
import { Role } from '@prisma/client';
import { prisma } from '../db/prisma';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { sendSuccess, sendError } from '../utils/response';
import { generateNumber } from '../utils/ticketNumber';

const router = Router();
router.use(authenticate);

const submitRequestSchema = z.object({
  catalogItemId: z.string().min(1),
  variablesData: z.record(z.unknown()).default({}),
  notes: z.string().max(1000).optional(),
});

router.get('/items', async (req, res, next) => {
  try {
    const { category } = req.query as Record<string, string>;
    const items = await prisma.serviceCatalogItem.findMany({
      where: {
        active: true,
        ...(category ? { category: { equals: category, mode: 'insensitive' } } : {}),
      },
      orderBy: { order: 'asc' },
    });
    return sendSuccess(res, items);
  } catch (err) {
    return next(err);
  }
});

router.get('/items/:id', async (req, res, next) => {
  try {
    const item = await prisma.serviceCatalogItem.findUnique({ where: { id: req.params.id } });
    if (!item || !item.active) return sendError(res, 'Catalog item not found', 404);
    return sendSuccess(res, item);
  } catch (err) {
    return next(err);
  }
});

router.get('/requests', async (req, res, next) => {
  try {
    const where = req.user!.role === Role.STUDENT ? { requestedForId: req.user!.id } : {};
    const requests = await prisma.serviceRequest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        catalogItem: { select: { id: true, name: true, category: true, icon: true } },
        requestedFor: { select: { id: true, name: true, email: true } },
      },
    });
    return sendSuccess(res, requests);
  } catch (err) {
    return next(err);
  }
});

router.post('/requests', validateBody(submitRequestSchema), async (req, res, next) => {
  try {
    const item = await prisma.serviceCatalogItem.findUnique({ where: { id: req.body.catalogItemId } });
    if (!item || !item.active) return sendError(res, 'Catalog item not found', 404);

    const created = await prisma.serviceRequest.create({
      data: {
        number: generateNumber('REQ'),
        catalogItemId: item.id,
        requestedForId: req.user!.id,
        variablesData: req.body.variablesData as any,
        notes: req.body.notes?.trim() || null,
      },
      include: {
        catalogItem: { select: { id: true, name: true, category: true } },
      },
    });

    await prisma.notification.create({
      data: {
        userId: req.user!.id,
        title: `Service Request Submitted: ${created.number}`,
        message: `Your request for ${item.name} has been received.`,
        type: 'success',
        linkUrl: `/catalog`,
      },
    });

    return sendSuccess(res, created, 'Service request submitted', 201);
  } catch (err) {
    return next(err);
  }
});

export default router;
