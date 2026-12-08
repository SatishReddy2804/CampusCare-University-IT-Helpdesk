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

const feedbackSchema = z.object({
  incidentId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comments: z.string().max(1500).optional(),
});

router.post('/', validateBody(feedbackSchema), async (req, res, next) => {
  try {
    const incident = await prisma.incident.findUnique({ where: { id: req.body.incidentId } });
    if (!incident) return sendError(res, 'Incident not found', 404);

    if (req.user!.role === Role.STUDENT && incident.callerId !== req.user!.id) {
      return sendError(res, 'You can only submit feedback for your own incidents', 403);
    }

    const existing = await prisma.feedback.findUnique({
      where: { incidentId_userId: { incidentId: incident.id, userId: req.user!.id } },
    });
    if (existing) {
      return sendError(res, 'You have already submitted feedback for this incident', 409);
    }

    const fb = await prisma.feedback.create({
      data: {
        number: generateNumber('FBK'),
        incidentId: incident.id,
        userId: req.user!.id,
        rating: req.body.rating,
        comments: req.body.comments?.trim() || null,
      },
    });

    return sendSuccess(res, fb, 'Feedback submitted', 201);
  } catch (err) {
    return next(err);
  }
});

router.get('/stats', async (_req, res, next) => {
  try {
    const feedbacks = await prisma.feedback.findMany({ select: { rating: true } });
    const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let sum = 0;
    for (const f of feedbacks) {
      if (f.rating >= 1 && f.rating <= 5) {
        distribution[f.rating]++;
        sum += f.rating;
      }
    }
    const totalReviews = feedbacks.length;
    const avgRating = totalReviews > 0 ? Math.round((sum / totalReviews) * 10) / 10 : 0;

    return sendSuccess(res, { totalReviews, avgRating, distribution });
  } catch (err) {
    return next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const where = req.user!.role === Role.STUDENT ? { userId: req.user!.id } : {};
    const list = await prisma.feedback.findMany({
      where,
      orderBy: { submittedOn: 'desc' },
      include: {
        incident: { select: { id: true, number: true, shortDescription: true } },
        user: { select: { id: true, name: true } },
      },
    });
    return sendSuccess(res, list);
  } catch (err) {
    return next(err);
  }
});

export default router;
