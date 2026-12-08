import { IncidentState, RiskLevel } from '@prisma/client';
import { prisma } from '../db/prisma';

export const PRIORITY_SCORES: Record<number, number> = {
  1: 100,
  2: 75,
  3: 50,
  4: 25,
  5: 10,
};

export interface RiskPolicyConfig {
  slaWeight: number;
  priorityWeight: number;
  workloadWeight: number;
  lowMax: number;
  mediumMax: number;
  highMax: number;
}

export const DEFAULT_RISK_POLICY: RiskPolicyConfig = {
  slaWeight: 0.5,
  priorityWeight: 0.25,
  workloadWeight: 0.25,
  lowMax: 39,
  mediumMax: 69,
  highMax: 84,
};

export function normalizeWorkloadScore(openTicketCount: number | null): number {
  if (openTicketCount === null) return 50; // Unassigned = moderate risk (matches ServiceNow SLARiskCalculator)
  if (openTicketCount <= 5) return Math.round((openTicketCount / 5) * 25);
  if (openTicketCount <= 10) return 25 + Math.round(((openTicketCount - 5) / 5) * 25);
  if (openTicketCount <= 15) return 50 + Math.round(((openTicketCount - 10) / 5) * 25);
  return Math.min(100, 75 + Math.round(((openTicketCount - 15) / 10) * 25));
}

export function classifyRiskScore(score: number, policy: RiskPolicyConfig = DEFAULT_RISK_POLICY): RiskLevel {
  if (score <= policy.lowMax) return RiskLevel.LOW;
  if (score <= policy.mediumMax) return RiskLevel.MEDIUM;
  if (score <= policy.highMax) return RiskLevel.HIGH;
  return RiskLevel.CRITICAL;
}

export function calculateSlaElapsedPercentage(slaStartedAt: Date, slaTargetMinutes: number, now = new Date()): number {
  if (slaTargetMinutes <= 0) return 0;
  const elapsedMinutes = Math.max(0, (now.getTime() - slaStartedAt.getTime()) / 60000);
  return Math.min(100, Math.round((elapsedMinutes / slaTargetMinutes) * 100));
}

export function calculateRiskScore(
  slaElapsedPct: number,
  priority: number,
  agentOpenCount: number | null,
  policy: RiskPolicyConfig = DEFAULT_RISK_POLICY
) {
  const priorityScore = PRIORITY_SCORES[priority] ?? 25;
  const workloadScore = normalizeWorkloadScore(agentOpenCount);

  const rawScore = Math.round(
    slaElapsedPct * policy.slaWeight +
      priorityScore * policy.priorityWeight +
      workloadScore * policy.workloadWeight
  );
  const score = Math.min(100, Math.max(0, rawScore));
  const level = classifyRiskScore(score, policy);

  const reason = `SLA: ${Math.round(slaElapsedPct)}% elapsed (w:${policy.slaWeight}), Priority: P${priority} (${priorityScore}/100, w:${policy.priorityWeight}), Workload: ${workloadScore}/100 (w:${policy.workloadWeight})`;

  return {
    score,
    level,
    reason,
    components: {
      slaElapsed: Math.round(slaElapsedPct),
      priorityScore,
      workloadScore,
    },
  };
}

export async function evaluateIncidentRisk(incidentId: string) {
  const incident = await prisma.incident.findUnique({ where: { id: incidentId } });
  if (!incident) return null;

  const cfg = await prisma.slaRiskConfig.findFirst({ where: { active: true } });
  const policy: RiskPolicyConfig = cfg
    ? {
        slaWeight: cfg.slaWeight,
        priorityWeight: cfg.priorityWeight,
        workloadWeight: cfg.workloadWeight,
        lowMax: cfg.lowMax,
        mediumMax: cfg.mediumMax,
        highMax: cfg.highMax,
      }
    : DEFAULT_RISK_POLICY;

  let openCount: number | null = null;
  if (incident.assignedToId) {
    openCount = await prisma.incident.count({
      where: {
        assignedToId: incident.assignedToId,
        state: { notIn: [IncidentState.RESOLVED, IncidentState.CLOSED, IncidentState.CANCELLED] },
      },
    });
  }

  const slaElapsed = calculateSlaElapsedPercentage(incident.slaStartedAt, incident.slaTargetMinutes);
  const result = calculateRiskScore(slaElapsed, incident.priority, openCount, policy);

  await prisma.incident.update({
    where: { id: incident.id },
    data: {
      riskScore: result.score,
      riskLevel: result.level,
      riskReason: result.reason,
      lastRiskEval: new Date(),
    },
  });

  return result;
}

export async function evaluateAllIncidentRisks() {
  const openIncidents = await prisma.incident.findMany({
    where: {
      state: { notIn: [IncidentState.RESOLVED, IncidentState.CLOSED, IncidentState.CANCELLED] },
    },
    select: { id: true },
  });

  let evaluated = 0;
  let highOrCritical = 0;
  for (const inc of openIncidents) {
    const res = await evaluateIncidentRisk(inc.id);
    if (res) {
      evaluated++;
      if (res.level === RiskLevel.HIGH || res.level === RiskLevel.CRITICAL) {
        highOrCritical++;
      }
    }
  }

  return { evaluated, highOrCritical };
}
