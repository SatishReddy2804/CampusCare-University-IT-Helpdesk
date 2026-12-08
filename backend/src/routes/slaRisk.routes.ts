import { Router } from 'express';
import { IncidentState, Prisma, RiskLevel, Role } from '@prisma/client';
import { prisma } from '../db/prisma';
import { authenticate, requireRoles } from '../middleware/auth';
import { sendSuccess } from '../utils/response';
import { calculateSlaElapsedPercentage, evaluateAllIncidentRisks } from '../engines/slaRiskCalculator';

const router = Router();
router.use(authenticate, requireRoles(Role.AGENT, Role.MANAGER, Role.ADMIN));

router.get('/summary', async (_req, res, next) => {
  try {
    const openFilter: Prisma.IncidentWhereInput = {
      state: { notIn: [IncidentState.RESOLVED, IncidentState.CLOSED, IncidentState.CANCELLED] },
    };

    const [totalActive, low, medium, high, critical, config] = await Promise.all([
      prisma.incident.count({ where: openFilter }),
      prisma.incident.count({ where: { ...openFilter, riskLevel: RiskLevel.LOW } }),
      prisma.incident.count({ where: { ...openFilter, riskLevel: RiskLevel.MEDIUM } }),
      prisma.incident.count({ where: { ...openFilter, riskLevel: RiskLevel.HIGH } }),
      prisma.incident.count({ where: { ...openFilter, riskLevel: RiskLevel.CRITICAL } }),
      prisma.slaRiskConfig.findFirst({ where: { active: true } }),
    ]);

    return sendSuccess(res, {
      totalActive,
      distribution: { low, medium, high, critical },
      config,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/incidents', async (req, res, next) => {
  try {
    const { riskLevel, priority, assignedToId } = req.query as Record<string, string>;

    const where: Prisma.IncidentWhereInput = {
      state: { notIn: [IncidentState.RESOLVED, IncidentState.CLOSED, IncidentState.CANCELLED] },
    };

    if (riskLevel && Object.values(RiskLevel).includes(riskLevel.toUpperCase() as RiskLevel)) {
      where.riskLevel = riskLevel.toUpperCase() as RiskLevel;
    }
    if (priority && !isNaN(Number(priority))) {
      where.priority = Number(priority);
    }
    if (assignedToId) {
      where.assignedToId = assignedToId;
    }

    const incidents = await prisma.incident.findMany({
      where,
      orderBy: [{ riskScore: 'desc' }, { priority: 'asc' }],
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
        campusService: { select: { id: true, name: true } },
      },
    });

    const enriched = incidents.map((inc) => ({
      ...inc,
      slaElapsedPct: calculateSlaElapsedPercentage(inc.slaStartedAt, inc.slaTargetMinutes),
    }));

    return sendSuccess(res, enriched);
  } catch (err) {
    return next(err);
  }
});

router.post('/evaluate', async (_req, res, next) => {
  try {
    const result = await evaluateAllIncidentRisks();
    return sendSuccess(res, result, 'SLA Risk evaluation completed');
  } catch (err) {
    return next(err);
  }
});

export default router;
