import { Router } from 'express';
import { IncidentState, RiskLevel, Role } from '@prisma/client';
import { prisma } from '../db/prisma';
import { authenticate, requireRoles } from '../middleware/auth';
import { sendSuccess } from '../utils/response';

const router = Router();
router.use(authenticate, requireRoles(Role.AGENT, Role.MANAGER, Role.ADMIN));

router.get('/overview', async (req, res, next) => {
  try {
    const openStates: IncidentState[] = [
      IncidentState.NEW,
      IncidentState.IN_PROGRESS,
      IncidentState.ON_HOLD,
    ];

    const [
      totalIncidents,
      openIncidents,
      resolvedIncidents,
      closedIncidents,
      highPriorityOpen,
      unassignedOpen,
      slaAtRisk,
      duplicateLinksCount,
      masterIncidentsCount,
      services,
      allIncidents,
      agents,
    ] = await Promise.all([
      prisma.incident.count(),
      prisma.incident.count({ where: { state: { in: openStates } } }),
      prisma.incident.count({ where: { state: IncidentState.RESOLVED } }),
      prisma.incident.count({ where: { state: IncidentState.CLOSED } }),
      prisma.incident.count({ where: { state: { in: openStates }, priority: { in: [1, 2] } } }),
      prisma.incident.count({ where: { state: { in: openStates }, assignedToId: null } }),
      prisma.incident.count({
        where: { state: { in: openStates }, riskLevel: { in: [RiskLevel.HIGH, RiskLevel.CRITICAL] } },
      }),
      prisma.duplicateIncidentLink.count(),
      prisma.incident.count({ where: { isMaster: true } }),
      prisma.campusService.findMany({ orderBy: { order: 'asc' } }),
      prisma.incident.findMany({
        select: {
          id: true,
          category: true,
          priority: true,
          state: true,
          riskLevel: true,
          assignedToId: true,
          createdAt: true,
          resolvedAt: true,
          slaTargetMinutes: true,
          slaStartedAt: true,
        },
      }),
      prisma.user.findMany({
        where: { role: { in: [Role.AGENT, Role.MANAGER] }, active: true },
        select: { id: true, name: true, email: true, department: true },
      }),
    ]);

    // Category distribution
    const categoryMap = new Map<string, number>();
    const priorityMap = new Map<number, number>([[1, 0], [2, 0], [3, 0], [4, 0], [5, 0]]);
    const riskMap = new Map<string, number>([['LOW', 0], ['MEDIUM', 0], ['HIGH', 0], ['CRITICAL', 0]]);
    const workloadMap = new Map<string, number>();
    let slaCompliant = 0;
    let slaEvaluatedForCompliance = 0;

    for (const inc of allIncidents) {
      categoryMap.set(inc.category, (categoryMap.get(inc.category) ?? 0) + 1);
      if (openStates.includes(inc.state)) {
        priorityMap.set(inc.priority, (priorityMap.get(inc.priority) ?? 0) + 1);
        if (inc.riskLevel) {
          riskMap.set(inc.riskLevel, (riskMap.get(inc.riskLevel) ?? 0) + 1);
        }
        if (inc.assignedToId) {
          workloadMap.set(inc.assignedToId, (workloadMap.get(inc.assignedToId) ?? 0) + 1);
        }
      }
      if (inc.resolvedAt) {
        slaEvaluatedForCompliance++;
        const elapsedMin = (inc.resolvedAt.getTime() - inc.slaStartedAt.getTime()) / 60000;
        if (elapsedMin <= inc.slaTargetMinutes) slaCompliant++;
      }
    }

    const byCategory = Array.from(categoryMap.entries()).map(([category, count]) => ({ category, count }));
    const byPriority = Array.from(priorityMap.entries()).map(([priority, count]) => ({
      priority: `P${priority}`,
      count,
    }));
    const byRiskLevel = Array.from(riskMap.entries()).map(([level, count]) => ({ level, count }));
    const agentWorkload = agents
      .map((a) => ({
        id: a.id,
        name: a.name,
        department: a.department,
        openCount: workloadMap.get(a.id) ?? 0,
      }))
      .sort((a, b) => b.openCount - a.openCount);

    const slaCompliancePct =
      slaEvaluatedForCompliance > 0 ? Math.round((slaCompliant / slaEvaluatedForCompliance) * 100) : 100;

    // Agent-specific quick metrics if requested
    const myOpen = await prisma.incident.count({
      where: { assignedToId: req.user!.id, state: { in: openStates } },
    });

    return sendSuccess(res, {
      kpis: {
        totalIncidents,
        openIncidents,
        resolvedIncidents,
        closedIncidents,
        highPriorityOpen,
        unassignedOpen,
        slaAtRisk,
        duplicateLinksCount,
        masterIncidentsCount,
        slaCompliancePct,
        myOpen,
      },
      byCategory,
      byPriority,
      byRiskLevel,
      agentWorkload,
      campusPulse: services,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
