import cron from 'node-cron';
import { env } from '../config.js';
import { scrapeQueue } from '../queues/scrapeQueue.js';
import { dbService } from '../services/dbService.js';
import { CircuitBreaker } from '../services/circuitBreaker.js';
import { logger } from '../lib/logger.js';
import { scrapers as mockScrapers } from '../data/mockData.js';

const circuitBreaker = new CircuitBreaker();

/**
 * CRON SCHEDULER — Entry point of the entire pipeline.
 *
 * Runs on the configured schedule (default: every 30 min).
 * For each active scraper, enqueues a scrape job into BullMQ,
 * skipping any scrapers whose circuit breaker is OPEN.
 */
export function startCronScheduler() {
  const schedule = env.CRON_SCHEDULE;

  if (!cron.validate(schedule)) {
    logger.error({ schedule }, 'Invalid cron expression');
    return;
  }

  logger.info({ schedule }, '⏰ Cron scheduler started');

  cron.schedule(schedule, async () => {
    logger.info('⏰ Cron tick — enqueuing scrape jobs for all active scrapers');

    try {
      // Try to get scrapers from DB first, fall back to mock data
      let scrapers = await dbService.getActiveScrapers();

      if (scrapers.length === 0) {
        // Fall back to mock scrapers for development
        logger.info('Using mock scrapers (DB not available or empty)');
        scrapers = mockScrapers.map((s) => ({
          id: s.id,
          name: s.name,
          brightDataCollectorId: s.brightDataCollectorId,
          targetUrl: s.targetUrl,
          description: s.description,
          expectedSchema: s.expectedSchema as any,
          status: s.status,
          healthScore: s.healthScore,
          currentVersion: s.currentVersion,
          createdAt: new Date(s.createdAt),
          updatedAt: new Date(s.updatedAt),
        })) as any;
      }

      let enqueued = 0;
      let skipped = 0;

      for (const scraper of scrapers) {
        // Check circuit breaker
        const cbState = circuitBreaker.getState(scraper.id);
        if (cbState.status === 'OPEN') {
          logger.warn({ scraperId: scraper.id, scraperName: scraper.name }, '⚡ Skipping — circuit breaker OPEN');
          skipped++;
          continue;
        }

        await scrapeQueue.add(`scrape-${scraper.id}`, {
          scraperId: scraper.id,
          scraperName: scraper.name,
          targetUrl: scraper.targetUrl,
          collectorId: scraper.brightDataCollectorId,
          triggeredBy: 'cron',
        });

        enqueued++;
      }

      logger.info({ enqueued, skipped, total: scrapers.length }, '⏰ Cron tick complete');
    } catch (error) {
      logger.error({ error }, '⏰ Cron tick failed');
    }
  });
}
