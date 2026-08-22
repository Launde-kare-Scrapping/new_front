import { Worker, Job } from 'bullmq';
import { redisConnection } from '../queues/connection.js';
import { HealJobData } from '../queues/healQueue.js';
import { verifyQueue } from '../queues/verifyQueue.js';
import { BrightDataService } from '../services/brightData.service.js';
import { HealingPromptBuilder } from '../services/healingPromptBuilder.js';
import { dbService } from '../services/dbService.js';
import { logger } from '../lib/logger.js';
import { env } from '../config.js';

const brightData = new BrightDataService();
const promptBuilder = new HealingPromptBuilder();

/**
 * HEAL WORKER — Triggered when data quality fails.
 *
 * Flow:
 *   1. Generate healing prompt via HealingPromptBuilder
 *   2. Call BrightData.healScraper() (Bright Data Heal)
 *   3. Call BrightData.approveHealing() (Bright Data Approve)
 *   4. Enqueue verify job to re-run and validate
 *   5. If attempts exceed max → Dead Letter Queue
 */
async function processHealJob(job: Job<HealJobData>) {
  const {
    scraperId, scraperName, targetUrl, collectorId,
    attemptNumber, affectedFields, evidence,
    healthLogId, previousFailure,
  } = job.data;

  logger.info({ scraperId, scraperName, attemptNumber }, '🩺 Heal job started');

  // Check if we've exceeded max healing attempts → Dead Letter
  if (attemptNumber > env.MAX_HEAL_ATTEMPTS) {
    logger.error({ scraperId, attemptNumber }, '☠️ Max heal attempts exceeded — moving to Dead Letter Queue');

    await dbService.createDeadLetterJob({
      originalJobId: job.id ?? `heal-${scraperId}`,
      scraperId,
      reason: `Exceeded max healing attempts (${env.MAX_HEAL_ATTEMPTS})`,
      failureCount: attemptNumber - 1,
      lastError: previousFailure ?? 'Health never recovered',
    });

    await dbService.updateScraperHealth(scraperId, 0, 'DEAD_LETTER');
    return { status: 'dead_lettered', attemptNumber };
  }

  // ─── STEP 1: Generate Healing Prompt ───
  const prompt = promptBuilder.build({
    attempt: attemptNumber,
    affectedFields,
    evidence,
    previousFailure,
  });

  logger.info({ scraperId, attemptNumber, promptLength: prompt.length }, '🔧 Healing prompt generated');

  // Log healing attempt in DB
  const healingAttempt = await dbService.createHealingAttempt({
    scraperId,
    healthLogId,
    attemptNumber,
    prompt,
    promptStrategy: attemptNumber === 1 ? 'broad_selector_repair' : attemptNumber === 2 ? 'dom_traversal' : 'fresh_extraction',
    status: 'IN_PROGRESS',
    beforeHealthScore: (evidence.healthScore as number) ?? undefined,
  });

  try {
    // ─── STEP 2: Bright Data Heal ───
    const healResult = await brightData.healScraper(scraperName, prompt);

    if (!healResult.ok) {
      logger.error({ scraperId, healJobId: healResult.jobId }, '❌ Bright Data heal failed');
      if (healingAttempt) {
        await dbService.completeHealingAttempt(healingAttempt.id, {
          status: 'FAILED',
          failureReason: 'Bright Data heal API returned error',
          completedAt: new Date(),
        });
      }
      throw new Error('Bright Data heal API failed');
    }

    // ─── STEP 3: Bright Data Approve ───
    const approveResult = await brightData.approveHealing(healResult.jobId);
    logger.info({ scraperId, approved: approveResult.approved }, '✅ Healing approved');

    // ─── STEP 4: Enqueue Verify Job (Re-run scraper) ───
    await verifyQueue.add(`verify-${scraperId}`, {
      scraperId,
      scraperName,
      targetUrl,
      collectorId,
      healAttemptNumber: attemptNumber,
      healingAttemptId: healingAttempt?.id,
      healthLogId,
      affectedFields,
      evidence,
      previousFailure,
    });

    logger.info({ scraperId, attemptNumber }, '📤 Verify job enqueued');
    return { status: 'healing_sent', attemptNumber, healJobId: healResult.jobId };

  } catch (error) {
    logger.error({ error, scraperId, attemptNumber }, '💥 Heal job crashed');
    if (healingAttempt) {
      await dbService.completeHealingAttempt(healingAttempt.id, {
        status: 'FAILED',
        failureReason: String(error),
        completedAt: new Date(),
      });
    }
    throw error;
  }
}

export function startHealWorker() {
  const worker = new Worker<HealJobData>('heal-queue', processHealJob, {
    connection: redisConnection,
    concurrency: 2,
  });

  worker.on('completed', (job) => {
    logger.info({ jobId: job.id, scraperId: job.data.scraperId }, '✅ Heal job completed');
  });

  worker.on('failed', (job, error) => {
    logger.error({ jobId: job?.id, error: error.message }, '❌ Heal job failed');
  });

  logger.info('🏗️  Heal worker started');
  return worker;
}
