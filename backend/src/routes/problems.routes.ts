import { Router } from 'express';
import { z } from 'zod';
import { ProblemState, Role } from '@prisma/client';
import { prisma } from '../db/prisma';
import { authenticate, requireRoles } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { sendSuccess, sendError } from '../utils/response';
import { generateNumber } from '../utils/ticketNumber';

const router = Router();
router.use(authenticate, requireRoles(Role.AGENT, Role.MANAGER, Role.ADMIN));

const createProblemSchema = z.object({
  shortDescription: z.string().min(5).max(200),
  description: z.string().min(10).max(4000),
  priority: z.number().int().min(1).max(4).default(2),
  rootCause: z.string().max(2000).optional(),
  workaround: z.string().max(2000).optional(),
  assignedToId: z.string().optional(),
});

const updateProblemSchema = z.object({
  state: z.nativeEnum(ProblemState).optional(),
  priority: z.number().int().min(1).max(4).optional(),
  rootCause: z.string().max(2000).nullable().optional(),
  workaround: z.string().max(2000).nullable().optional(),
  resolutionNotes: z.string().max(2000).nullable().optional(),
  assignedToId: z.string().nullable().optional(),
});

router.get('/', async (_req, res, next) => {
  try {
    const problems = await prisma.problem.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
        _count: { select: { incidents: true } },
      },
    });
    return sendSuccess(res, problems);
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const problem = await prisma.problem.findUnique({
      where: { id: req.params.id },
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
        incidents: {
          select: {
            id: true,
            number: true,
            shortDescription: true,
            state: true,
            priority: true,
            createdAt: true,
          },
        },
      },
    });
    if (!problem) return sendError(res, 'Problem not found', 404);
    return sendSuccess(res, problem);
  } catch (err) {
    return next(err);
  }
});

router.post('/', validateBody(createProblemSchema), async (req, res, next) => {
  try {
    const problem = await prisma.problem.create({
      data: {
        number: generateNumber('PRB'),
        ...req.body,
      },
    });
    return sendSuccess(res, problem, 'Problem created', 201);
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', validateBody(updateProblemSchema), async (req, res, next) => {
  try {
    const problem = await prisma.problem.update({
      where: { id: String(req.params.id) },
      data: req.body,
    });
    return sendSuccess(res, problem, 'Problem updated');
  } catch (err) {
    return next(err);
  }
});

export default router;
