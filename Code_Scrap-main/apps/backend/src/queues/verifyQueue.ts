import { Queue } from 'bullmq';
import { redisConnection } from './connection.js';

export interface VerifyJobData {
  scraperId: string;
  scraperName: string;
  targetUrl: string;
  collectorId: string;
  healAttemptNumber: number;
  healingAttemptId?: string;
  healthLogId?: string;
  affectedFields: string[];
  evidence: Record<string, unknown>;
  previousFailure?: string;
}

export const verifyQueue = new Queue<VerifyJobData>('verify-queue', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 1,
    removeOnComplete: { count: 50 },
    removeOnFail: { count: 50 },
  },
});
