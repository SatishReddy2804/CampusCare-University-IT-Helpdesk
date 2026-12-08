import { describe, it, expect } from 'vitest';
import { RiskLevel, ServiceStatus } from '@prisma/client';
import {
  calculateDuplicateScore,
  computeKeywordScore,
  tokenizeText,
  DUPLICATE_THRESHOLD,
} from '../src/engines/duplicateDetector';
import { determineServiceStatus } from '../src/engines/campusPulseAggregator';
import {
  calculateRiskScore,
  classifyRiskScore,
  normalizeWorkloadScore,
} from '../src/engines/slaRiskCalculator';

describe('DuplicateDetector Engine (30/30/40 Jaccard Model)', () => {
  it('removes stop words and normalizes tokens', () => {
    const tokens = tokenizeText('The Wi-Fi is not connecting in Block B Room 204!');
    expect(tokens).toContain('wi');
    expect(tokens).toContain('fi');
    expect(tokens).toContain('connecting');
    expect(tokens).toContain('block');
    expect(tokens).not.toContain('the');
    expect(tokens).not.toContain('is');
  });

  it('computes high similarity (>= 70) for matching category, location, and keywords', () => {
    const incA = {
      category: 'Network',
      subcategory: 'Wi-Fi',
      location: 'Block B - Room 204',
      campusServiceId: 'svc-wifi',
      shortDescription: 'Campus Wi-Fi dropping in Block B Lecture Hall 204',
    };
    const incB = {
      category: 'Network',
      subcategory: 'Wi-Fi',
      location: 'Block B - Room 204',
      campusServiceId: 'svc-wifi',
      shortDescription: 'Wi-Fi dropping in Block B Lecture Hall 204',
    };

    const score = calculateDuplicateScore(incA, incB);
    expect(score.categoryScore).toBe(100);
    expect(score.locationScore).toBe(100);
    expect(score.keywordScore).toBeGreaterThanOrEqual(80);
    expect(score.total).toBeGreaterThanOrEqual(DUPLICATE_THRESHOLD);
  });

  it('computes low similarity (< 70) for unrelated incidents', () => {
    const incA = {
      category: 'Network',
      subcategory: 'Wi-Fi',
      location: 'Block B',
      campusServiceId: 'svc-wifi',
      shortDescription: 'Eduroam Wi-Fi authentication timeout',
    };
    const incB = {
      category: 'Printing',
      subcategory: 'Hardware',
      location: 'Central Library',
      campusServiceId: 'svc-print',
      shortDescription: 'Paper jam in library printer station 2',
    };

    const score = calculateDuplicateScore(incA, incB);
    expect(score.total).toBeLessThan(DUPLICATE_THRESHOLD);
    expect(computeKeywordScore(incA.shortDescription, incB.shortDescription)).toBe(0);
  });
});

describe('CampusPulseAggregator Engine', () => {
  it('marks service as OUTAGE when 2 or more open P1 incidents exist', () => {
    expect(determineServiceStatus(2, 0)).toBe(ServiceStatus.OUTAGE);
    expect(determineServiceStatus(3, 1)).toBe(ServiceStatus.OUTAGE);
  });

  it('marks service as DEGRADED when 1 P1 or >=1 P2 incident exists', () => {
    expect(determineServiceStatus(1, 0)).toBe(ServiceStatus.DEGRADED);
    expect(determineServiceStatus(0, 1)).toBe(ServiceStatus.DEGRADED);
    expect(determineServiceStatus(0, 4)).toBe(ServiceStatus.DEGRADED);
  });

  it('marks service as OPERATIONAL when 0 P1 and 0 P2 incidents exist', () => {
    expect(determineServiceStatus(0, 0)).toBe(ServiceStatus.OPERATIONAL);
  });
});

describe('SLARiskCalculator Engine (50/25/25 Deterministic Model)', () => {
  it('normalizes agent workload consistently with ServiceNow SLARiskCalculator', () => {
    expect(normalizeWorkloadScore(null)).toBe(50);
    expect(normalizeWorkloadScore(0)).toBe(0);
    expect(normalizeWorkloadScore(5)).toBe(25);
    expect(normalizeWorkloadScore(10)).toBe(50);
    expect(normalizeWorkloadScore(15)).toBe(75);
    expect(normalizeWorkloadScore(25)).toBe(100);
  });

  it('classifies risk scores into Low (0-39), Medium (40-69), High (70-84), Critical (85-100)', () => {
    expect(classifyRiskScore(0)).toBe(RiskLevel.LOW);
    expect(classifyRiskScore(39)).toBe(RiskLevel.LOW);
    expect(classifyRiskScore(40)).toBe(RiskLevel.MEDIUM);
    expect(classifyRiskScore(69)).toBe(RiskLevel.MEDIUM);
    expect(classifyRiskScore(70)).toBe(RiskLevel.HIGH);
    expect(classifyRiskScore(84)).toBe(RiskLevel.HIGH);
    expect(classifyRiskScore(85)).toBe(RiskLevel.CRITICAL);
    expect(classifyRiskScore(100)).toBe(RiskLevel.CRITICAL);
  });

  it('computes exact weighted risk score (50% SLA, 25% Priority, 25% Workload)', () => {
    // 90% SLA elapsed * 0.5 = 45; P1 (100) * 0.25 = 25; 15 open tickets (75) * 0.25 = 18.75 -> 89 CRITICAL
    const result = calculateRiskScore(90, 1, 15);
    expect(result.score).toBe(89);
    expect(result.level).toBe(RiskLevel.CRITICAL);
    expect(result.components.slaElapsed).toBe(90);
    expect(result.components.priorityScore).toBe(100);
    expect(result.components.workloadScore).toBe(75);
  });
});
