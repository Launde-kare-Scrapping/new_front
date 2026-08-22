export type JobStatus = 'QUEUED' | 'RUNNING' | 'SUCCESS' | 'FAILED' | 'DEGRADED' | 'HEALING' | 'VERIFIED' | 'DEAD_LETTER';

export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface ScraperMetric {
  name: string;
  value: number;
  status: 'healthy' | 'warning' | 'critical';
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: { code: string; message: string } | null;
}

export interface SearchRequest {
  query: string;
  location?: string;
  budget?: string;
}

export interface HealthEvaluation {
  healthy: boolean;
  healthScore: number;
  failureType?: string;
  affectedFields: string[];
  evidence: Record<string, unknown>;
  severity: Severity;
}
