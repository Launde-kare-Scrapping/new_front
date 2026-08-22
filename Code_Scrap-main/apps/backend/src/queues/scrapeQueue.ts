import { Queue } from 'bullmq';
import { redisConnection } from './connection.js';

export interface ScrapeJobData {
  scraperId: string;
  scraperName: string;
  targetUrl: string;
  collectorId: string;
  triggeredBy: 'cron' | 'manual' | 'heal-verify';
}

export const scrapeQueue = new Queue<ScrapeJobData>('scrape-queue', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 50 },
  },
});
