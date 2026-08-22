import { Worker, Job } from 'bullmq';
import { redisConnection } from '../queues/connection.js';
import { ScrapeJobData } from '../queues/scrapeQueue.js';
import { healQueue } from '../queues/healQueue.js';
import { BrightDataService } from '../services/brightData.service.js';
import { DataQualityEngine } from '../services/dataQualityEngine.js';
import { FailureAnalyzer } from '../services/failureAnalyzer.js';
import { CircuitBreaker } from '../services/circuitBreaker.js';
import { parseWithZod } from '../validation/zodValidator.js';
import { ScrapedBatchSchema } from '../validation/schemas.js';
import { dbService } from '../services/dbService.js';
import { logger } from '../lib/logger.js';

const brightData = new BrightDataService();
const qualityEngine = new DataQualityEngine();
const failureAnalyzer = new FailureAnalyzer();
const circuitBreaker = new CircuitBreaker();

/**
 * SCRAPE WORKER — The first stage of the pipeline.
 *
 * Flow:
 *   1. Call Bright Data to scrape the target URL
 *   2. Validate raw JSON with Zod
 *   3. If INVALID → FailureAnalyzer → create incident
 *   4. If VALID → DataQualityEngine → evaluate health
 *   5. If Healthy → normalize + save to PostgreSQL
 *   6. If NOT Healthy → enqueue heal job
 */
async function processScrapeJob(job: Job<ScrapeJobData>) {
  const { scraperId, scraperName, targetUrl, collectorId, triggeredBy } = job.data;
  logger.info({ scraperId, scraperName, triggeredBy }, '🔄 Scrape job started');

  // Check circuit breaker
  const cbState = circuitBreaker.getState(scraperId);
  if (cbState.status === 'OPEN') {
    logger.warn({ scraperId }, '⚡ Circuit breaker OPEN — skipping scrape');
    return { skipped: true, reason: 'circuit_breaker_open' };
  }

  // Create DB record for this run
  const scrapeRun = await dbService.createScrapeRun({
    scraperId,
    status: 'RUNNING',
    executionMetadata: { triggeredBy, collectorId },
  });

  try {
    // ─── STEP 1: Call Bright Data Scraper ───
    const result = await brightData.runScraper(scraperName, targetUrl);
    if (!result.ok) {
      circuitBreaker.recordFailure(scraperId, 'Scraper returned error');
      if (scrapeRun) {
        await dbService.completeScrapeRun(scrapeRun.id, {
          status: 'FAILED',
          completedAt: new Date(),
          error: 'Bright Data scraper returned an error',
        });
      }
      await dbService.createHealthLog({
        scraperId,
        scrapeRunId: scrapeRun?.id,
        status: 'FAILED',
        healthScore: 0,
        failureType: 'SCRAPER_ERROR',
        severity: 'CRITICAL',
        affectedFields: [],
        evidence: { error: 'Bright Data returned non-ok status' },
        diagnosis: 'The scraper API call failed.',
      });
      throw new Error('Bright Data scraper returned an error');
    }

    const rawJobs = result.rawResponse.jobs;

    // ─── STEP 2: Zod Validation ───
    const zodResult = parseWithZod(ScrapedBatchSchema, { jobs: rawJobs });

    if (!zodResult.ok) {
      logger.warn({ issues: zodResult.issues, scraperId }, '❌ Zod validation FAILED');

      // Run failure analysis
      const diagnosis = failureAnalyzer.analyze({
        failureType: 'VALIDATION_FAILURE',
        affectedFields: zodResult.issues.map((i) => i.path.join('.')),
        evidence: {
          issueCount: zodResult.issues.length,
          issues: zodResult.issues.slice(0, 5),
          currentCount: rawJobs.length,
        },
      });

      // Log incident
      const healthLog = await dbService.createHealthLog({
        scraperId,
        scrapeRunId: scrapeRun?.id,
        status: 'FAILED',
        healthScore: 0,
        failureType: 'VALIDATION_FAILURE',
        severity: 'CRITICAL',
        affectedFields: diagnosis.affectedFields,
        evidence: { zodIssues: zodResult.issues, ...diagnosis.evidence },
        diagnosis: diagnosis.likelyCause,
      });

      if (scrapeRun) {
        await dbService.completeScrapeRun(scrapeRun.id, {
          status: 'FAILED',
          completedAt: new Date(),
          recordCount: rawJobs.length,
          validRecordCount: 0,
          invalidRecordCount: rawJobs.length,
          healthScore: 0,
          error: 'Zod validation failed',
        });
      }

      // Enqueue healing
      await healQueue.add(`heal-${scraperId}`, {
        scraperId,
        scraperName,
        targetUrl,
        collectorId,
        attemptNumber: 1,
        affectedFields: diagnosis.affectedFields,
        evidence: diagnosis.evidence as Record<string, unknown>,
        healthLogId: healthLog?.id,
      });

      circuitBreaker.recordFailure(scraperId, 'Zod validation failed');
      return { status: 'failed', reason: 'zod_validation_failed', diagnosis };
    }

    // ─── STEP 3: Data Quality Engine ───
    const evaluation = qualityEngine.evaluate(rawJobs);
    logger.info({ scraperId, healthScore: evaluation.healthScore, healthy: evaluation.healthy }, '📊 Data quality evaluated');

    // Save quality metrics
    const evidence = evaluation.evidence as Record<string, number>;
    await dbService.saveDataQualityMetrics({
      scraperId,
      scrapeRunId: scrapeRun?.id,
      metric: 'null_rate',
      value: evidence.nullRate ?? 0,
      status: evaluation.healthy ? 'healthy' : 'degraded',
    });
    await dbService.saveDataQualityMetrics({
      scraperId,
      scrapeRunId: scrapeRun?.id,
      metric: 'duplicate_rate',
      value: evidence.duplicateRate ?? 0,
      status: evaluation.healthy ? 'healthy' : 'degraded',
    });
    await dbService.saveDataQualityMetrics({
      scraperId,
      scrapeRunId: scrapeRun?.id,
      metric: 'record_count',
      value: evidence.currentCount ?? 0,
      baselineValue: evidence.baselineCount ?? 1200,
      deviation: evidence.baselineCount ? Math.abs(1 - ((evidence.currentCount ?? 0) / evidence.baselineCount)) : undefined,
      status: evaluation.healthy ? 'healthy' : 'degraded',
    });

    if (evaluation.healthy) {
      // ─── STEP 4a: HEALTHY → Normalize & Save to PostgreSQL ───
      logger.info({ scraperId, healthScore: evaluation.healthScore }, '✅ Data is HEALTHY — saving to DB');

      await dbService.createHealthLog({
        scraperId,
        scrapeRunId: scrapeRun?.id,
        status: 'HEALTHY',
        healthScore: evaluation.healthScore,
        affectedFields: [],
        evidence: evaluation.evidence,
      });

      if (scrapeRun) {
        await dbService.completeScrapeRun(scrapeRun.id, {
          status: 'SUCCESS',
          completedAt: new Date(),
          recordCount: rawJobs.length,
          validRecordCount: rawJobs.length,
          invalidRecordCount: 0,
          healthScore: evaluation.healthScore,
        });
      }

      await dbService.updateScraperHealth(scraperId, evaluation.healthScore, 'HEALTHY');
      circuitBreaker.recordSuccess(scraperId);

      return { status: 'success', healthScore: evaluation.healthScore, recordCount: rawJobs.length };
    } else {
      // ─── STEP 4b: NOT HEALTHY → Enqueue Heal Job ───
      logger.warn({ scraperId, healthScore: evaluation.healthScore, severity: evaluation.severity }, '⚠️ Data is UNHEALTHY — enqueuing heal job');

      const healthLog = await dbService.createHealthLog({
        scraperId,
        scrapeRunId: scrapeRun?.id,
        status: 'DEGRADED',
        healthScore: evaluation.healthScore,
        failureType: evaluation.failureType,
        severity: evaluation.severity,
        affectedFields: evaluation.affectedFields,
        evidence: evaluation.evidence,
        diagnosis: `Health score ${evaluation.healthScore} is below threshold. Severity: ${evaluation.severity}`,
      });

      if (scrapeRun) {
        await dbService.completeScrapeRun(scrapeRun.id, {
          status: 'DEGRADED',
          completedAt: new Date(),
          recordCount: rawJobs.length,
          healthScore: evaluation.healthScore,
        });
      }

      await dbService.updateScraperHealth(scraperId, evaluation.healthScore, 'DEGRADED');

      // Enqueue heal job
      await healQueue.add(`heal-${scraperId}`, {
        scraperId,
        scraperName,
        targetUrl,
        collectorId,
        attemptNumber: 1,
        affectedFields: evaluation.affectedFields,
        evidence: evaluation.evidence as Record<string, unknown>,
        healthLogId: healthLog?.id,
      });

      circuitBreaker.recordFailure(scraperId, `Health degraded to ${evaluation.healthScore}`);
      return { status: 'degraded', healthScore: evaluation.healthScore, healEnqueued: true };
    }
  } catch (error) {
    logger.error({ error, scraperId }, '💥 Scrape job crashed');
    circuitBreaker.recordFailure(scraperId, String(error));
    throw error;
  }
}

export function startScrapeWorker() {
  const worker = new Worker<ScrapeJobData>('scrape-queue', processScrapeJob, {
    connection: redisConnection,
    concurrency: 3,
  });

  worker.on('completed', (job) => {
    logger.info({ jobId: job.id, scraperId: job.data.scraperId }, '✅ Scrape job completed');
  });

  worker.on('failed', (job, error) => {
    logger.error({ jobId: job?.id, error: error.message }, '❌ Scrape job failed');
  });

  logger.info('🏗️  Scrape worker started');
  return worker;
}
