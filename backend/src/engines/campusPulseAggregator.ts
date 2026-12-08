import { IncidentState, ServiceStatus } from '@prisma/client';
import { prisma } from '../db/prisma';

export const OUTAGE_P1_COUNT = 2;
export const DEGRADED_HIGH_COUNT = 1;

export function determineServiceStatus(p1Count: number, p2Count: number): ServiceStatus {
  if (p1Count >= OUTAGE_P1_COUNT) return ServiceStatus.OUTAGE;
  if (p1Count >= 1 || p2Count >= DEGRADED_HIGH_COUNT) return ServiceStatus.DEGRADED;
  return ServiceStatus.OPERATIONAL;
}

export async function recalculateServiceStatus(serviceId: string) {
  const svc = await prisma.campusService.findUnique({ where: { id: serviceId } });
  if (!svc) return null;

  const openStates: IncidentState[] = [
    IncidentState.NEW,
    IncidentState.IN_PROGRESS,
    IncidentState.ON_HOLD,
  ];

  const [p1Count, p2Count, totalOpen] = await Promise.all([
    prisma.incident.count({
      where: { campusServiceId: serviceId, priority: 1, state: { in: openStates } },
    }),
    prisma.incident.count({
      where: { campusServiceId: serviceId, priority: 2, state: { in: openStates } },
    }),
    prisma.incident.count({
      where: { campusServiceId: serviceId, state: { in: openStates } },
    }),
  ]);

  const status = determineServiceStatus(p1Count, p2Count);

  const updated = await prisma.campusService.update({
    where: { id: serviceId },
    data: {
      status,
      incidentCount: totalOpen,
      lastUpdated: new Date(),
    },
  });

  return { service: updated, p1Count, p2Count, totalOpen };
}

export async function recalculateAllServices() {
  const services = await prisma.campusService.findMany({ orderBy: { order: 'asc' } });
  const results = [];
  for (const svc of services) {
    const res = await recalculateServiceStatus(svc.id);
    if (res) results.push(res);
  }
  return results;
}
