import { randomInt } from 'crypto';

export function generateNumber(prefix: string): string {
  const ts = Date.now().toString().slice(-5);
  const rand = randomInt(10, 99);
  return `${prefix}${ts}${rand}`;
}

export function calculatePriority(impact: number, urgency: number): number {
  // Standard ITSM Impact x Urgency matrix (1=High, 2=Medium, 3=Low)
  const matrix: Record<string, number> = {
    '1-1': 1,
    '1-2': 2,
    '1-3': 3,
    '2-1': 2,
    '2-2': 3,
    '2-3': 4,
    '3-1': 3,
    '3-2': 4,
    '3-3': 5,
  };
  return matrix[`${impact}-${urgency}`] ?? 3;
}

export function slaMinutesForPriority(priority: number): number {
  switch (priority) {
    case 1:
      return 60;
    case 2:
      return 120;
    case 3:
      return 240;
    case 4:
      return 480;
    default:
      return 720;
  }
}
