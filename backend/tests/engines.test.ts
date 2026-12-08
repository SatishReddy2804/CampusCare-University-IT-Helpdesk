import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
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
    assert.ok(tokens.includes('wi'));
    assert.ok(tokens.includes('fi'));
    assert.ok(tokens.includes('connecting'));
    assert.ok(tokens.includes('block'));
    assert.ok(!tokens.includes('the'));
    assert.ok(!tokens.includes('is'));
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
    assert.equal(score.categoryScore, 100);
    assert.equal(score.locationScore, 100);
    assert.ok(score.keywordScore >= 80);
    assert.ok(score.total >= DUPLICATE_THRESHOLD);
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
    assert.ok(score.total < DUPLICATE_THRESHOLD);
    assert.equal(computeKeywordScore(incA.shortDescription, incB.shortDescription), 0);
  });
});

describe('CampusPulseAggregator Engine', () => {
  it('marks service as OUTAGE when 2 or more open P1 incidents exist', () => {
    assert.equal(determineServiceStatus(2, 0), ServiceStatus.OUTAGE);
    assert.equal(determineServiceStatus(3, 1), ServiceStatus.OUTAGE);
  });

  it('marks service as DEGRADED when 1 P1 or >=1 P2 incident exists', () => {
    assert.equal(determineServiceStatus(1, 0), ServiceStatus.DEGRADED);
    assert.equal(determineServiceStatus(0, 1), ServiceStatus.DEGRADED);
    assert.equal(determineServiceStatus(0, 4), ServiceStatus.DEGRADED);
  });

  it('marks service as OPERATIONAL when 0 P1 and 0 P2 incidents exist', () => {
    assert.equal(determineServiceStatus(0, 0), ServiceStatus.OPERATIONAL);
  });
});

describe('SLARiskCalculator Engine (50/25/25 Deterministic Model)', () => {
  it('normalizes agent workload consistently with ServiceNow SLARiskCalculator', () => {
    assert.equal(normalizeWorkloadScore(null), 50);
    assert.equal(normalizeWorkloadScore(0), 0);
    assert.equal(normalizeWorkloadScore(5), 25);
    assert.equal(normalizeWorkloadScore(10), 50);
    assert.equal(normalizeWorkloadScore(15), 75);
    assert.equal(normalizeWorkloadScore(25), 100);
  });

  it('classifies risk scores into Low (0-39), Medium (40-69), High (70-84), Critical (85-100)', () => {
    assert.equal(classifyRiskScore(0), RiskLevel.LOW);
    assert.equal(classifyRiskScore(39), RiskLevel.LOW);
    assert.equal(classifyRiskScore(40), RiskLevel.MEDIUM);
    assert.equal(classifyRiskScore(69), RiskLevel.MEDIUM);
    assert.equal(classifyRiskScore(70), RiskLevel.HIGH);
    assert.equal(classifyRiskScore(84), RiskLevel.HIGH);
    assert.equal(classifyRiskScore(85), RiskLevel.CRITICAL);
    assert.equal(classifyRiskScore(100), RiskLevel.CRITICAL);
  });

  it('computes exact weighted risk score (50% SLA, 25% Priority, 25% Workload)', () => {
    const result = calculateRiskScore(90, 1, 15);
    assert.equal(result.score, 89);
    assert.equal(result.level, RiskLevel.CRITICAL);
    assert.equal(result.components.slaElapsed, 90);
    assert.equal(result.components.priorityScore, 100);
    assert.equal(result.components.workloadScore, 75);
  });
});
