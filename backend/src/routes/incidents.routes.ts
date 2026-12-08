import { Router } from 'express';
import { z } from 'zod';
import { IncidentState, Prisma, Role } from '@prisma/client';
import { prisma } from '../db/prisma';
import { authenticate, requireRoles } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { sendSuccess, sendError } from '../utils/response';
import { calculatePriority, generateNumber, slaMinutesForPriority } from '../utils/ticketNumber';
import { detectAndLinkDuplicate } from '../engines/duplicateDetector';
import { recalculateServiceStatus } from '../engines/campusPulseAggregator';
import { evaluateIncidentRisk } from '../engines/slaRiskCalculator';

const router = Router();
router.use(authenticate);

const createIncidentSchema = z.object({
  shortDescription: z.string().min(5).max(200),
  description: z.string().min(10).max(4000),
  category: z.string().min(2).max(100),
  subcategory: z.string().max(100).optional(),
  location: z.string().max(150).optional(),
  campusServiceId: z.string().optional(),
  impact: z.number().int().min(1).max(3).default(3),
  urgency: z.number().int().min(1).max(3).default(3),
});

const updateIncidentSchema = z.object({
  state: z.nativeEnum(IncidentState).optional(),
  priority: z.number().int().min(1).max(5).optional(),
  assignmentGroup: z.string().max(100).optional(),
  assignedToId: z.string().nullable().optional(),
  problemId: z.string().nullable().optional(),
  resolutionNotes: z.string().max(2000).optional(),
});

const commentSchema = z.object({
  content: z.string().min(1).max(2000),
});

const assignSchema = z.object({
  assignedToId: z.string().nullable(),
  assignmentGroup: z.string().max(100).optional(),
});

const resolveSchema = z.object({
  resolutionNotes: z.string().min(5).max(2000),
});

/**
 * @openapi
 * /api/v1/incidents:
 *   get:
 *     summary: List incidents (students see own; agents/managers/admins see all)
 *     tags: [Incidents]
 */
router.get('/', async (req, res, next) => {
  try {
    const {
      search = '',
      state,
      priority,
      category,
      assignedToMe,
      unassigned,
      riskLevel,
      page = '1',
      limit = '20',
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query as Record<string, string>;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

    const where: Prisma.IncidentWhereInput = {};

    // Role-based access restriction: students can ONLY view their own incidents
    if (req.user!.role === Role.STUDENT) {
      where.callerId = req.user!.id;
    } else {
      if (assignedToMe === 'true') {
        where.assignedToId = req.user!.id;
      }
      if (unassigned === 'true') {
        where.assignedToId = null;
      }
    }

    if (state && Object.values(IncidentState).includes(state as IncidentState)) {
      where.state = state as IncidentState;
    }
    if (priority && !isNaN(Number(priority))) {
      where.priority = Number(priority);
    }
    if (category) {
      where.category = { equals: category, mode: 'insensitive' };
    }
    if (riskLevel) {
      where.riskLevel = riskLevel.toUpperCase() as any;
    }
    if (search.trim()) {
      where.OR = [
        { number: { contains: search.trim(), mode: 'insensitive' } },
        { shortDescription: { contains: search.trim(), mode: 'insensitive' } },
        { description: { contains: search.trim(), mode: 'insensitive' } },
      ];
    }

    const allowedSortFields = new Set(['createdAt', 'updatedAt', 'priority', 'riskScore', 'number', 'state']);
    const orderField = allowedSortFields.has(sortBy) ? sortBy : 'createdAt';
    const orderDir = sortOrder === 'asc' ? 'asc' : 'desc';

    const [total, items] = await Promise.all([
      prisma.incident.count({ where }),
      prisma.incident.findMany({
        where,
        orderBy: { [orderField]: orderDir },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
        include: {
          caller: { select: { id: true, name: true, email: true, department: true } },
          assignedTo: { select: { id: true, name: true, email: true } },
          campusService: { select: { id: true, name: true, slug: true, status: true } },
        },
      }),
    ]);

    return sendSuccess(res, items, 'Incidents retrieved', 200, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * @openapi
 * /api/v1/incidents:
 *   post:
 *     summary: Create a new incident with automatic duplicate detection and CampusPulse update
 *     tags: [Incidents]
 */
router.post('/', validateBody(createIncidentSchema), async (req, res, next) => {
  try {
    const { shortDescription, description, category, subcategory, location, campusServiceId, impact, urgency } =
      req.body;

    const priority = calculatePriority(impact, urgency);
    const slaTargetMinutes = slaMinutesForPriority(priority);

    const incident = await prisma.incident.create({
      data: {
        number: generateNumber('INC'),
        shortDescription: shortDescription.trim(),
        description: description.trim(),
        category: category.trim(),
        subcategory: subcategory?.trim() || null,
        location: location?.trim() || null,
        campusServiceId: campusServiceId || null,
        impact,
        urgency,
        priority,
        slaTargetMinutes,
        callerId: req.user!.id,
      },
      include: {
        caller: { select: { id: true, name: true, email: true } },
        campusService: { select: { id: true, name: true, slug: true, status: true } },
      },
    });

    // Run deterministic CampusCare engines
    const duplicateResult = await detectAndLinkDuplicate(incident.id);
    if (incident.campusServiceId) {
      await recalculateServiceStatus(incident.campusServiceId);
    }
    await evaluateIncidentRisk(incident.id);

    await prisma.auditLog.create({
      data: {
        actorId: req.user!.id,
        action: 'INCIDENT_CREATED',
        entityType: 'Incident',
        entityId: incident.id,
        details: { number: incident.number, duplicateFound: !!duplicateResult },
      },
    });

    const refreshed = await prisma.incident.findUnique({
      where: { id: incident.id },
      include: {
        caller: { select: { id: true, name: true, email: true } },
        campusService: { select: { id: true, name: true, slug: true, status: true } },
      },
    });

    return sendSuccess(
      res,
      {
        incident: refreshed,
        duplicateDetected: duplicateResult
          ? {
              masterIncidentNumber: duplicateResult.masterIncidentNumber,
              similarityScore: duplicateResult.link.similarityScore,
            }
          : null,
      },
      'Incident submitted successfully',
      201
    );
  } catch (err) {
    return next(err);
  }
});

/**
 * @openapi
 * /api/v1/incidents/{id}:
 *   get:
 *     summary: Get incident details (work notes hidden from students)
 *     tags: [Incidents]
 */
router.get('/:id', async (req, res, next) => {
  try {
    const isStudent = req.user!.role === Role.STUDENT;

    const incident = await prisma.incident.findUnique({
      where: { id: String(req.params.id) },
      include: {
        caller: { select: { id: true, name: true, email: true, department: true, title: true } },
        assignedTo: { select: { id: true, name: true, email: true, title: true } },
        campusService: { select: { id: true, name: true, slug: true, status: true } },
        problem: { select: { id: true, number: true, shortDescription: true, state: true } },
        duplicateOf: { select: { id: true, number: true, shortDescription: true, state: true } },
        childDuplicates: { select: { id: true, number: true, shortDescription: true, state: true } },
        comments: {
          // Security: NEVER expose internal work notes to students
          where: isStudent ? { isWorkNote: false } : undefined,
          orderBy: { createdAt: 'asc' },
          include: { author: { select: { id: true, name: true, role: true } } },
        },
        masterLinks: isStudent
          ? false
          : {
              include: {
                duplicateIncident: { select: { id: true, number: true, shortDescription: true, state: true } },
              },
            },
        duplicateLinks: isStudent
          ? false
          : {
              include: {
                masterIncident: { select: { id: true, number: true, shortDescription: true, state: true } },
              },
            },
        feedbacks: {
          where: isStudent ? { userId: req.user!.id } : undefined,
        },
      },
    });

    if (!incident) {
      return sendError(res, 'Incident not found', 404);
    }

    if (isStudent && incident.callerId !== req.user!.id) {
      return sendError(res, 'You do not have permission to view this incident', 403);
    }

    return sendSuccess(res, incident);
  } catch (err) {
    return next(err);
  }
});

router.patch(
  '/:id',
  requireRoles(Role.AGENT, Role.MANAGER, Role.ADMIN),
  validateBody(updateIncidentSchema),
  async (req, res, next) => {
    try {
      const existing = await prisma.incident.findUnique({ where: { id: String(req.params.id) } });
      if (!existing) return sendError(res, 'Incident not found', 404);

      const data: Prisma.IncidentUpdateInput = { ...req.body };
      if (req.body.state === IncidentState.RESOLVED && !existing.resolvedAt) {
        data.resolvedAt = new Date();
      }

      const updated = await prisma.incident.update({
        where: { id: String(req.params.id) },
        data,
        include: {
          caller: { select: { id: true, name: true, email: true } },
          assignedTo: { select: { id: true, name: true, email: true } },
          campusService: { select: { id: true, name: true, slug: true, status: true } },
        },
      });

      if (updated.campusServiceId) {
        await recalculateServiceStatus(updated.campusServiceId);
      }
      await evaluateIncidentRisk(updated.id);

      return sendSuccess(res, updated, 'Incident updated');
    } catch (err) {
      return next(err);
    }
  }
);

router.post('/:id/comments', validateBody(commentSchema), async (req, res, next) => {
  try {
    const incident = await prisma.incident.findUnique({ where: { id: String(req.params.id) } });
    if (!incident) return sendError(res, 'Incident not found', 404);

    if (req.user!.role === Role.STUDENT && incident.callerId !== req.user!.id) {
      return sendError(res, 'Insufficient permissions', 403);
    }

    const comment = await prisma.incidentComment.create({
      data: {
        incidentId: incident.id,
        authorId: req.user!.id,
        content: req.body.content.trim(),
        isWorkNote: false,
      },
      include: { author: { select: { id: true, name: true, role: true } } },
    });

    if (req.user!.role !== Role.STUDENT && incident.callerId !== req.user!.id) {
      await prisma.notification.create({
        data: {
          userId: incident.callerId,
          title: `Update on ${incident.number}`,
          message: `${req.user!.name} commented on your incident.`,
          type: 'info',
          linkUrl: `/requests/${incident.id}`,
        },
      });
    }

    return sendSuccess(res, comment, 'Comment added', 201);
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/:id/work-notes',
  requireRoles(Role.AGENT, Role.MANAGER, Role.ADMIN),
  validateBody(commentSchema),
  async (req, res, next) => {
    try {
      const incident = await prisma.incident.findUnique({ where: { id: String(req.params.id) } });
      if (!incident) return sendError(res, 'Incident not found', 404);

      const note = await prisma.incidentComment.create({
        data: {
          incidentId: incident.id,
          authorId: req.user!.id,
          content: req.body.content.trim(),
          isWorkNote: true,
        },
        include: { author: { select: { id: true, name: true, role: true } } },
      });

      return sendSuccess(res, note, 'Work note added', 201);
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/:id/assign',
  requireRoles(Role.AGENT, Role.MANAGER, Role.ADMIN),
  validateBody(assignSchema),
  async (req, res, next) => {
    try {
      const incident = await prisma.incident.findUnique({ where: { id: String(req.params.id) } });
      if (!incident) return sendError(res, 'Incident not found', 404);

      const updated = await prisma.incident.update({
        where: { id: incident.id },
        data: {
          assignedToId: req.body.assignedToId,
          assignmentGroup: req.body.assignmentGroup ?? incident.assignmentGroup,
          state: incident.state === IncidentState.NEW && req.body.assignedToId ? IncidentState.IN_PROGRESS : incident.state,
        },
        include: {
          assignedTo: { select: { id: true, name: true, email: true } },
        },
      });

      await evaluateIncidentRisk(updated.id);

      if (req.body.assignedToId) {
        await prisma.notification.create({
          data: {
            userId: req.body.assignedToId,
            title: `Assigned: ${incident.number}`,
            message: `You have been assigned to "${incident.shortDescription}".`,
            type: 'info',
            linkUrl: `/agent/incidents/${incident.id}`,
          },
        });
      }

      return sendSuccess(res, updated, 'Incident assigned');
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/:id/resolve',
  requireRoles(Role.AGENT, Role.MANAGER, Role.ADMIN),
  validateBody(resolveSchema),
  async (req, res, next) => {
    try {
      const incident = await prisma.incident.findUnique({ where: { id: String(req.params.id) } });
      if (!incident) return sendError(res, 'Incident not found', 404);

      const updated = await prisma.incident.update({
        where: { id: incident.id },
        data: {
          state: IncidentState.RESOLVED,
          resolvedAt: new Date(),
          resolutionNotes: req.body.resolutionNotes.trim(),
        },
      });

      if (updated.campusServiceId) {
        await recalculateServiceStatus(updated.campusServiceId);
      }

      await prisma.notification.create({
        data: {
          userId: incident.callerId,
          title: `Resolved: ${incident.number}`,
          message: `Your incident "${incident.shortDescription}" has been resolved. Please share feedback.`,
          type: 'success',
          linkUrl: `/requests/${incident.id}`,
        },
      });

      return sendSuccess(res, updated, 'Incident resolved');
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
