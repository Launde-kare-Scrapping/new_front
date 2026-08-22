export class HealingPromptBuilder {
  build({
    attempt,
    affectedFields,
    evidence,
    previousFailure,
  }: {
    attempt: number;
    affectedFields: string[];
    evidence: Record<string, unknown>;
    previousFailure?: string;
  }) {
    if (attempt === 1) {
      return `The ${affectedFields.join(', ')} field is degraded. Investigate the current DOM structure and restore the scraper while preserving the existing schema.`;
    }

    if (attempt === 2) {
      return `The previous healing attempt failed validation. The ${affectedFields.join(', ')} fields still appear invalid. Inspect the actual DOM hierarchy and locate the data relative to the main job-card container instead of repeating the previous selector strategy. Evidence: ${JSON.stringify(evidence)}.`;
    }

    return `This is the final recovery attempt. Do not repeat the prior extraction strategy. Investigate the current page structure and restore ${affectedFields.join(', ')} using a fresh DOM traversal method. Previous failure: ${previousFailure ?? 'unknown'}. Validation evidence: ${JSON.stringify(evidence)}.`;
  }
}
