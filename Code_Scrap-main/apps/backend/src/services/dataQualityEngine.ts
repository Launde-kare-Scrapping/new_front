import { HealthEvaluation } from '../types.js';

export class DataQualityEngine {
  evaluate(records: unknown[], baselineCount = 1200): HealthEvaluation {
    const count = Array.isArray(records) ? records.length : 0;
    const nullRate = this.calculateNullRate(records);
    const duplicateRate = this.calculateDuplicateRate(records);

    const healthScore = this.calculateHealthScore(count, nullRate, duplicateRate, baselineCount);

    return {
      healthy: healthScore >= 70,
      healthScore,
      failureType: healthScore < 70 ? 'FIELD_DEGRADATION' : undefined,
      affectedFields: ['salary', 'company'],
      evidence: {
        currentCount: count,
        baselineCount,
        nullRate,
        duplicateRate,
      },
      severity: healthScore < 40 ? 'CRITICAL' : healthScore < 70 ? 'HIGH' : 'LOW',
    };
  }

  private calculateNullRate(records: unknown[]) {
    if (!records.length) return 1;
    let nulls = 0;
    for (const record of records) {
      if (record && typeof record === 'object') {
        const job = record as Record<string, unknown>;
        if (!job.salary || !job.company || !job.location) nulls += 1;
      }
    }
    return nulls / records.length;
  }

  private calculateDuplicateRate(records: unknown[]) {
    if (!records.length) return 1;
    const seen = new Set<string>();
    let duplicates = 0;
    for (const record of records) {
      const key = JSON.stringify(record);
      if (seen.has(key)) duplicates += 1;
      seen.add(key);
    }
    return duplicates / records.length;
  }

  private calculateHealthScore(currentCount: number, nullRate: number, duplicateRate: number, baselineCount: number) {
    const countScore = Math.min(100, (currentCount / baselineCount) * 100);
    const completenessScore = Math.max(0, 100 - (nullRate * 100 * 1.5));
    const duplicateScore = Math.max(0, 100 - (duplicateRate * 100 * 2));
    const weighted = countScore * 0.25 + completenessScore * 0.4 + duplicateScore * 0.35;
    return Math.max(0, Math.min(100, Math.round(weighted)));
  }
}
