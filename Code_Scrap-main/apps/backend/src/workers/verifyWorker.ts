import { Worker, Job } from 'bullmq';
import { redisConnection } from '../queues/connection.js';
import { VerifyJobData } from '../queues/verifyQueue.js';
import { healQueue } from '../queues/healQueue.js';
import { BrightDataService } from '../services/brightData.service.js';
import { DataQualityEngine } from '../services/dataQualityEngine.js';
import { CircuitBreaker } from '../services/circuitBreaker.js';
import { parseWithZod } from '../validation/zodValidator.js';
import { ScrapedBatchSchema } from '../validation/schemas.js';
import { dbService } from '../services/dbService.js';
import { logger } from '../lib/logger.js';
import { env } from '../config.js';

const brightData = new BrightDataService();
const qualityEngine = new DataQualityEngine();
const circuitBreaker = new CircuitBreaker();

/**
 * VERIFY WORKER — Runs after healing to validate recovery.
 *
 * Flow:
 *   1. Re-run the scraper (via Bright Data)
 *   2. Validate with Zod + DataQualityEngine
 *   3. If Healthy → Recovery ✓ (update DB, reset circuit breaker)
 *   4. If NOT Healthy and attempts left → Retry (re-enqueue heal)
 *   5. If NOT Healthy and no attempts left → Escalate (dead letter)
 */
async function processVerifyJob(job: Job<VerifyJobData>) {
  const {
    scraperId, scraperName, targetUrl, collectorId,
    healAttemptNumber, healingAttemptId, healthLogId,
    affectedFields, evidence, previousFailure,
  } = job.data;

  logger.info({ scraperId, scraperName, healAttemptNumber }, '🔍 Verify job started — re-running scraper');

  try {
    // ─── STEP 1: Re-run Scraper ───
    const result = await brightData.runScraper(scraperName, targetUrl);

    if (!result.ok) {
      logger.error({ scraperId }, '❌ Verification scrape failed');
      // Retry healing
      await retryOrEscalate(job.data, 'Verification scrape returned error');
      return { status: 'verify_scrape_failed' };
    }

    const rawJobs = result.rawResponse.jobs;

    // ─── STEP 2: Zod Validation ───
    const zodResult = parseWithZod(ScrapedBatchSchema, { jobs: rawJobs });

    if (!zodResult.ok) {
      logger.warn({ scraperId, issues: zodResult.issues.length }, '❌ Verification: Zod validation still failing');
      await retryOrEscalate(job.data, `Zod validation failed with ${zodResult.issues.length} issues`);
      return { status: 'verify_validation_failed' };
    }

    // ─── STEP 3: Data Quality Evaluation ───
    const evaluation = qualityEngine.evaluate(rawJobs);

    // Update healing attempt record
    if (healingAttemptId) {
      await dbService.completeHealingAttempt(healingAttemptId, {
        status: evaluation.healthy ? 'SUCCESS' : 'FAILED',
        afterHealthScore: evaluation.healthScore,
        failureReason: evaluation.healthy ? undefined : `Health score ${evaluation.healthScore} still below threshold`,
        completedAt: new Date(),
      });
    }

    if (evaluation.healthy) {
      // ─── STEP 3a: Recovery ✓ ───
      logger.info({ scraperId, healthScore: evaluation.healthScore }, '🎉 RECOVERY VERIFIED — scraper healed successfully!');

      await dbService.createHealthLog({
        scraperId,
        status: 'RECOVERED',
        healthScore: evaluation.healthScore,
        affectedFields: [],
        evidence: { ...evaluation.evidence, healAttemptNumber, recoveredAt: new Date().toISOString() },
        diagnosis: `Recovered after ${healAttemptNumber} healing attempt(s).`,
      });

      await dbService.updateScraperHealth(scraperId, evaluation.healthScore, 'HEALTHY');
      circuitBreaker.recordSuccess(scraperId);

      // Save the verified data
      const scrapeRun = await dbService.createScrapeRun({
        scraperId,
        status: 'VERIFIED',
        recordCount: rawJobs.length,
        validRecordCount: rawJobs.length,
        invalidRecordCount: 0,
        healthScore: evaluation.healthScore,
        executionMetadata: { triggeredBy: 'heal-verify', healAttemptNumber },
      });
      if (scrapeRun) {
        await dbService.completeScrapeRun(scrapeRun.id, {
          status: 'VERIFIED',
          completedAt: new Date(),
        });
      }

      return { status: 'recovered', healthScore: evaluation.healthScore, healAttemptNumber };

    } else {
      // ─── STEP 3b: Still unhealthy → Retry or Escalate ───
      logger.warn({ scraperId, healthScore: evaluation.healthScore, healAttemptNumber }, '⚠️ Verification FAILED — health not recovered');
      await retryOrEscalate(job.data, `Health score ${evaluation.healthScore} after heal attempt ${healAttemptNumber}`);
      return { status: 'verify_health_failed', healthScore: evaluation.healthScore };
    }

  } catch (error) {
    logger.error({ error, scraperId }, '💥 Verify job crashed');
    throw error;
  }
}

/** Either re-enqueue a heal job (retry) or send to dead letter queue (escalate) */
async function retryOrEscalate(data: VerifyJobData, failureReason: string) {
  const nextAttempt = data.healAttemptNumber + 1;

  if (nextAttempt > env.MAX_HEAL_ATTEMPTS) {
    // ─── ESCALATE → Dead Letter Queue ───
    logger.error({ scraperId: data.scraperId, attempts: data.healAttemptNumber }, '☠️ ESCALATING to Dead Letter Queue');

    await dbService.createDeadLetterJob({
      originalJobId: `verify-${data.scraperId}`,
      scraperId: data.scraperId,
      reason: failureReason,
      failureCount: data.healAttemptNumber,
      lastError: failureReason,
    });

    await dbService.updateScraperHealth(data.scraperId, 0, 'DEAD_LETTER');
    await dbService.createHealthLog({
      scraperId: data.scraperId,
      status: 'DEAD_LETTER',
      healthScore: 0,
      failureType: 'UNRECOVERABLE',
      severity: 'CRITICAL',
      affectedFields: data.affectedFields,
      evidence: { ...data.evidence, failureReason, totalAttempts: data.healAttemptNumber },
      diagnosis: `Exhausted all ${env.MAX_HEAL_ATTEMPTS} healing attempts. Manual intervention required.`,
    });

  } else {
    // ─── RETRY → Re-enqueue heal job ───
    logger.info({ scraperId: data.scraperId, nextAttempt }, '🔁 Retrying healing');

    await healQueue.add(`heal-${data.scraperId}`, {
      scraperId: data.scraperId,
      scraperName: data.scraperName,
      targetUrl: data.targetUrl,
      collectorId: data.collectorId,
      attemptNumber: nextAttempt,
      affectedFields: data.affectedFields,
      evidence: data.evidence,
      healthLogId: data.healthLogId,
      previousFailure: failureReason,
    });
  }
}

export function startVerifyWorker() {
  const worker = new Worker<VerifyJobData>('verify-queue', processVerifyJob, {
    connection: redisConnection,
    concurrency: 2,
  });

  worker.on('completed', (job) => {
    logger.info({ jobId: job.id, scraperId: job.data.scraperId }, '✅ Verify job completed');
  });

  worker.on('failed', (job, error) => {
    logger.error({ jobId: job?.id, error: error.message }, '❌ Verify job failed');
  });

  logger.info('🏗️  Verify worker started');
  return worker;
}
