import { Queue } from 'bullmq';
import { redisConnection } from './connection.js';

export interface HealJobData {
  scraperId: string;
  scraperName: string;
  targetUrl: string;
  collectorId: string;
  attemptNumber: number;
  affectedFields: string[];
  evidence: Record<string, unknown>;
  healthLogId?: string;
  previousFailure?: string;
}

export const healQueue = new Queue<HealJobData>('heal-queue', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 1,
    removeOnComplete: { count: 50 },
    removeOnFail: { count: 50 },
  },
});
