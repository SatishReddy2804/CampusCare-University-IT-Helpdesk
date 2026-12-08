import 'dotenv/config';
import { prisma } from '../db/prisma';
import { recalculateAllServices } from '../engines/campusPulseAggregator';
import { evaluateAllIncidentRisks } from '../engines/slaRiskCalculator';

async function run() {
  console.log('[ScheduledEvaluation] Starting CampusPulse & SLA Risk evaluation...');
  const [pulseResults, riskResults] = await Promise.all([
    recalculateAllServices(),
    evaluateAllIncidentRisks(),
  ]);
  console.log(
    `[ScheduledEvaluation] Completed: ${pulseResults.length} services updated, ${riskResults.evaluated} incidents evaluated (${riskResults.highOrCritical} high/critical).`
  );
}

run()
  .catch((err) => {
    console.error('[ScheduledEvaluation] Failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
