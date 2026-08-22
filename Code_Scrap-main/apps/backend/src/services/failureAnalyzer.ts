export class FailureAnalyzer {
  analyze(input: {
    failureType?: string;
    affectedFields: string[];
    evidence: Record<string, unknown>;
    baseline?: number;
  }) {
    const confidence = input.evidence.currentCount && input.baseline
      ? Math.min(0.96, Math.max(0.6, (Number(input.evidence.currentCount) / Number(input.baseline)) * 0.9))
      : 0.82;

    return {
      failureType: input.failureType ?? 'FIELD_DEGRADATION',
      severity: 'CRITICAL',
      affectedFields: input.affectedFields,
      likelyCause: 'Target page structure or extractor selectors changed, causing field degradation.',
      confidence: Number(confidence.toFixed(2)),
      evidence: input.evidence,
    };
  }
}
