import { IncidentState } from '@prisma/client';
import { prisma } from '../db/prisma';
import { generateNumber } from '../utils/ticketNumber';

export const DUPLICATE_THRESHOLD = 70;
export const CATEGORY_WEIGHT = 30;
export const LOCATION_WEIGHT = 30;
export const KEYWORD_WEIGHT = 40;

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
  'may', 'might', 'shall', 'can', 'need', 'dare', 'ought', 'used', 'to', 'of',
  'in', 'for', 'on', 'with', 'at', 'by', 'from', 'as', 'into', 'through', 'during',
  'before', 'after', 'above', 'below', 'between', 'out', 'off', 'over', 'under',
  'again', 'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why',
  'how', 'all', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
  'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just',
  'because', 'but', 'and', 'or', 'if', 'while', 'about', 'up', 'it', 'its', 'i',
  'my', 'me', 'we', 'our', 'you', 'your', 'he', 'she', 'they', 'them', 'this',
  'that', 'these', 'those', 'what', 'which', 'who', 'whom',
]);

export interface IncidentComparable {
  category?: string | null;
  subcategory?: string | null;
  shortDescription?: string | null;
  location?: string | null;
  campusServiceId?: string | null;
}

export interface DuplicateScoreBreakdown {
  total: number;
  categoryScore: number;
  locationScore: number;
  keywordScore: number;
  categoryMatch: boolean;
  locationMatch: boolean;
  matchDetails: string;
}

export function tokenizeText(text: string): string[] {
  const normalized = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
  const words = normalized.split(/\s+/);
  const result: string[] = [];
  for (const raw of words) {
    const word = raw.trim();
    if (word.length > 1 && !STOP_WORDS.has(word)) {
      result.push(word);
    }
  }
  return result;
}

export function computeCategoryScore(
  cat1?: string | null,
  subcat1?: string | null,
  cat2?: string | null,
  subcat2?: string | null
): number {
  if (!cat1 || !cat2) return 0;
  if (cat1.toLowerCase() === cat2.toLowerCase()) {
    if (subcat1 && subcat2 && subcat1.toLowerCase() === subcat2.toLowerCase()) return 100;
    if (subcat1 && subcat2 && subcat1.toLowerCase() !== subcat2.toLowerCase()) return 50;
    return 75;
  }
  return 0;
}

export function computeLocationScore(
  loc1?: string | null,
  svc1?: string | null,
  loc2?: string | null,
  svc2?: string | null
): number {
  let score = 0;
  let factors = 0;

  if (svc1 && svc2) {
    factors++;
    if (svc1 === svc2) score += 100;
  }
  if (loc1 && loc2) {
    factors++;
    if (loc1.trim().toLowerCase() === loc2.trim().toLowerCase()) score += 100;
  }

  if (factors === 0) return 0;
  return Math.round(score / factors);
}

export function computeKeywordScore(desc1?: string | null, desc2?: string | null): number {
  if (!desc1 || !desc2) return 0;
  const tokens1 = tokenizeText(desc1);
  const tokens2 = tokenizeText(desc2);
  if (tokens1.length === 0 || tokens2.length === 0) return 0;

  const set1 = new Set(tokens1);
  const set2 = new Set(tokens2);

  let intersection = 0;
  for (const key of set1) {
    if (set2.has(key)) intersection++;
  }
  const union = new Set([...set1, ...set2]).size;
  if (union === 0) return 0;

  return Math.round((intersection / union) * 100);
}

export function calculateDuplicateScore(
  a: IncidentComparable,
  b: IncidentComparable
): DuplicateScoreBreakdown {
  const categoryScore = computeCategoryScore(a.category, a.subcategory, b.category, b.subcategory);
  const locationScore = computeLocationScore(a.location, a.campusServiceId, b.location, b.campusServiceId);
  const keywordScore = computeKeywordScore(a.shortDescription, b.shortDescription);

  const total = Math.round(
    (categoryScore * CATEGORY_WEIGHT) / 100 +
      (locationScore * LOCATION_WEIGHT) / 100 +
      (keywordScore * KEYWORD_WEIGHT) / 100
  );

  const matchDetails = `Category: ${categoryScore}/100, Location/CI: ${locationScore}/100, Keywords: ${keywordScore}/100, Total: ${total}/100`;

  return {
    total,
    categoryScore,
    locationScore,
    keywordScore,
    categoryMatch: categoryScore > 0,
    locationMatch: locationScore > 0,
    matchDetails,
  };
}

export async function detectAndLinkDuplicate(newIncidentId: string) {
  const newIncident = await prisma.incident.findUnique({ where: { id: newIncidentId } });
  if (!newIncident) return null;

  const cfg = await prisma.slaRiskConfig.findFirst({ where: { active: true } });
  const threshold = cfg?.duplicateThreshold ?? DUPLICATE_THRESHOLD;

  const candidates = await prisma.incident.findMany({
    where: {
      id: { not: newIncident.id },
      state: { notIn: [IncidentState.RESOLVED, IncidentState.CLOSED, IncidentState.CANCELLED] },
      duplicateOfId: null, // Prefer linking to non-child (master or standalone) incidents
    },
    orderBy: { createdAt: 'asc' },
  });

  let bestMatch: { id: string; number: string; breakdown: DuplicateScoreBreakdown } | null = null;

  for (const candidate of candidates) {
    const breakdown = calculateDuplicateScore(newIncident, candidate);
    if (breakdown.total >= threshold && (!bestMatch || breakdown.total > bestMatch.breakdown.total)) {
      bestMatch = { id: candidate.id, number: candidate.number, breakdown };
    }
  }

  if (!bestMatch) return null;

  const link = await prisma.$transaction(async (tx) => {
    const createdLink = await tx.duplicateIncidentLink.create({
      data: {
        number: generateNumber('DUP'),
        masterIncidentId: bestMatch!.id,
        duplicateIncidentId: newIncident.id,
        similarityScore: bestMatch!.breakdown.total,
        categoryMatch: bestMatch!.breakdown.categoryMatch,
        locationMatch: bestMatch!.breakdown.locationMatch,
        keywordScore: bestMatch!.breakdown.keywordScore,
        matchDetails: bestMatch!.breakdown.matchDetails,
      },
    });

    await tx.incident.update({
      where: { id: newIncident.id },
      data: { duplicateOfId: bestMatch!.id },
    });

    await tx.incident.update({
      where: { id: bestMatch!.id },
      data: {
        isMaster: true,
        dupCount: { increment: 1 },
      },
    });

    return createdLink;
  });

  return {
    found: true,
    masterIncidentId: bestMatch.id,
    masterIncidentNumber: bestMatch.number,
    link,
  };
}
