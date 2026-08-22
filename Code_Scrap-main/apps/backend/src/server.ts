import Fastify from 'fastify';
import { env } from './config.js';
import { logger } from './lib/logger.js';
import { BrightDataService } from './services/brightData.service.js';
import { DataQualityEngine } from './services/dataQualityEngine.js';
import { FailureAnalyzer } from './services/failureAnalyzer.js';
import { HealingPromptBuilder } from './services/healingPromptBuilder.js';
import { CircuitBreaker } from './services/circuitBreaker.js';
import { dbService } from './services/dbService.js';
import { scrapers as mockScrapers, incidents as mockIncidents, queueState as mockQueueState } from './data/mockData.js';

// BullMQ Queues
import { scrapeQueue } from './queues/scrapeQueue.js';
import { healQueue } from './queues/healQueue.js';
import { verifyQueue } from './queues/verifyQueue.js';

// Workers
import { startScrapeWorker } from './workers/scrapeWorker.js';
import { startHealWorker } from './workers/healWorker.js';
import { startVerifyWorker } from './workers/verifyWorker.js';

// Scheduler
import { startCronScheduler } from './scheduler/cronScheduler.js';

const app = Fastify({ logger: true });

const brightDataService = new BrightDataService();
const dataQualityEngine = new DataQualityEngine();
const failureAnalyzer = new FailureAnalyzer();
const healingPromptBuilder = new HealingPromptBuilder();
const circuitBreaker = new CircuitBreaker();

// ─── CORS support ───
app.addHook('onRequest', async (request, reply) => {
  reply.header('Access-Control-Allow-Origin', '*');
  reply.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  reply.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (request.method === 'OPTIONS') {
    reply.status(204).send();
  }
});

// ═══════════════════════════════════════════════
// SYSTEM ENDPOINTS
// ═══════════════════════════════════════════════

app.get('/api/system/health', async () => ({
  success: true,
  data: { status: 'ok', uptime: process.uptime(), environment: env.NODE_ENV },
  error: null,
}));

// ═══════════════════════════════════════════════
// SCRAPER ENDPOINTS (live data from DB + mock fallback)
// ═══════════════════════════════════════════════

app.get('/api/scrapers', async () => {
  const dbScrapers = await dbService.getAllScrapers();
  const data = dbScrapers.length > 0 ? dbScrapers : mockScrapers;
  return { success: true, data, error: null };
});

app.get('/api/scrapers/:id', async (request) => {
  const { id } = request.params as { id: string };

  // Try DB first
  const dbScraper = await dbService.getScraperById(id);
  if (dbScraper) {
    return { success: true, data: dbScraper, error: null };
  }

  // Fallback to mock
  const scraper = mockScrapers.find((item) => item.id === id) ?? mockScrapers[0];
  return {
    success: true,
    data: { ...scraper, quality: { title: 99, company: 98, location: 97, salary: 94 } },
    error: null,
  };
});

// ═══════════════════════════════════════════════
// INCIDENT ENDPOINTS (live data from DB + mock fallback)
// ═══════════════════════════════════════════════

app.get('/api/incidents', async () => {
  const dbIncidents = await dbService.getRecentIncidents();
  if (dbIncidents.length > 0) {
    return {
      success: true,
      data: dbIncidents.map((inc: any) => ({
        id: inc.id,
        scraperId: inc.scraperId,
        scraperName: (inc as any).scraper?.name ?? 'Unknown',
        status: inc.status,
        healthScore: inc.healthScore,
        failureType: inc.failureType,
        severity: inc.severity,
        affectedFields: inc.affectedFields,
        diagnosis: inc.diagnosis,
        createdAt: inc.createdAt,
      })),
      error: null,
    };
  }
  return { success: true, data: mockIncidents, error: null };
});

app.get('/api/incidents/:id', async (request) => {
  const { id } = request.params as { id: string };

  const dbIncident = await dbService.getIncidentById(id);
  if (dbIncident) {
    return {
      success: true,
      data: {
        ...dbIncident,
        scraperName: (dbIncident as any).scraper?.name ?? 'Unknown',
        timeline: (dbIncident.healingAttempts ?? []).map((ha: any) => ({
          time: ha.startedAt,
          status: ha.status,
          message: `Healing attempt #${ha.attemptNumber} — ${ha.promptStrategy}`,
        })),
      },
      error: null,
    };
  }

  // Fallback
  return {
    success: true,
    data: {
      id: 'inc-001',
      timeline: [
        { time: '13:01', status: 'started', message: 'Scrape started' },
        { time: '13:02', status: 'failed', message: 'Validation failed' },
        { time: '13:03', status: 'alert', message: 'Failure diagnosed' },
        { time: '13:04', status: 'healing', message: 'Healing attempt #1' },
        { time: '13:06', status: 'recovered', message: 'Healing succeeded' },
      ],
    },
    error: null,
  };
});

// ═══════════════════════════════════════════════
// HEALING ENDPOINTS (live data from DB + mock fallback)
// ═══════════════════════════════════════════════

app.get('/api/healing', async () => {
  const dbAttempts = await dbService.getHealingAttempts();
  if (dbAttempts.length > 0) {
    return {
      success: true,
      data: dbAttempts.map((ha: any) => ({
        id: ha.id,
        scraper: ha.scraper?.name ?? 'Unknown',
        attempt: ha.attemptNumber,
        strategy: ha.promptStrategy,
        beforeHealth: ha.beforeHealthScore,
        afterHealth: ha.afterHealthScore,
        status: ha.status,
        startedAt: ha.startedAt,
        completedAt: ha.completedAt,
      })),
      error: null,
    };
  }

  return {
    success: true,
    data: [
      { id: 'heal-1', scraper: 'Internshala', attempt: 1, strategy: 'Broad selector repair', beforeHealth: 31, afterHealth: 42, status: 'FAILED' },
      { id: 'heal-2', scraper: 'Internshala', attempt: 2, strategy: 'DOM traversal', beforeHealth: 42, afterHealth: 94, status: 'SUCCESS' },
    ],
    error: null,
  };
});

// ═══════════════════════════════════════════════
// QUEUE ENDPOINTS (live BullMQ state + mock fallback)
// ═══════════════════════════════════════════════

app.get('/api/queues', async () => {
  try {
    const [scrapeWaiting, scrapeActive, scrapeCompleted, scrapeFailed] = await Promise.all([
      scrapeQueue.getWaitingCount(),
      scrapeQueue.getActiveCount(),
      scrapeQueue.getCompletedCount(),
      scrapeQueue.getFailedCount(),
    ]);
    const [healWaiting, healActive, healCompleted, healFailed] = await Promise.all([
      healQueue.getWaitingCount(),
      healQueue.getActiveCount(),
      healQueue.getCompletedCount(),
      healQueue.getFailedCount(),
    ]);
    const [verifyWaiting, verifyActive, verifyCompleted, verifyFailed] = await Promise.all([
      verifyQueue.getWaitingCount(),
      verifyQueue.getActiveCount(),
      verifyQueue.getCompletedCount(),
      verifyQueue.getFailedCount(),
    ]);

    return {
      success: true,
      data: {
        'scrape-queue': { waiting: scrapeWaiting, active: scrapeActive, completed: scrapeCompleted, failed: scrapeFailed },
        'heal-queue': { waiting: healWaiting, active: healActive, completed: healCompleted, failed: healFailed },
        'verify-queue': { waiting: verifyWaiting, active: verifyActive, completed: verifyCompleted, failed: verifyFailed },
      },
      error: null,
    };
  } catch {
    return { success: true, data: mockQueueState, error: null };
  }
});

// ═══════════════════════════════════════════════
// DEAD LETTER ENDPOINTS (live data from DB + mock fallback)
// ═══════════════════════════════════════════════

app.get('/api/dead-letter', async () => {
  const dbDlq = await dbService.getDeadLetterJobs();
  if (dbDlq.length > 0) {
    return {
      success: true,
      data: dbDlq.map((dlj: any) => ({
        id: dlj.id,
        scraper: dlj.scraper?.name ?? 'Unknown',
        reason: dlj.reason,
        attempts: dlj.failureCount,
        lastError: dlj.lastError,
        severity: 'CRITICAL',
        createdAt: dlj.createdAt,
      })),
      error: null,
    };
  }

  return {
    success: true,
    data: [{ id: 'dlq-1', scraper: 'Internshala', reason: 'DOM mutation', attempts: 3, lastError: 'Health never recovered', severity: 'CRITICAL' }],
    error: null,
  };
});

// ═══════════════════════════════════════════════
// SSE STREAM ENDPOINT — /api/chat/stream
// ═══════════════════════════════════════════════

app.get('/api/chat/stream', async (request, reply) => {
  reply.raw.setHeader('Content-Type', 'text/event-stream');
  reply.raw.setHeader('Cache-Control', 'no-cache');
  reply.raw.setHeader('Connection', 'keep-alive');
  reply.raw.setHeader('Access-Control-Allow-Origin', '*');

  // 1. Send status event
  reply.raw.write(`event: status\ndata: ${JSON.stringify({ message: 'Booting Scraper Studio... Ingesting Indian platform stream...' })}\n\n`);

  const indianJobsPayload = [
    {
      id: 'job-01',
      title: 'Machine Learning Research Intern',
      company: 'OPENAI INDIA',
      location: 'Gurgaon, NCR · Hybrid',
      salary: '₹45,000 / month',
      source: 'INTERNSHALA LIVE',
      type: 'Internship',
      matchScore: 98,
      tags: ['PyTorch', 'Transformers', 'Reinforcement Learning', 'Zero-G Compute'],
      postedAt: '12m ago',
      description: 'Work on multimodal generative reasoning architectures and automated evaluation pipelines. Mentorship by senior research staff with stipend bonus.',
    },
    {
      id: 'job-02',
      title: 'AI Systems and Backend Engineer',
      company: 'GOOGLE DEEPMIND INDIA',
      location: 'Bengaluru, Karnataka · Remote-first',
      salary: '₹65,000 / month',
      source: 'GOOGLE JOBS INDIA',
      type: 'Full-time',
      matchScore: 95,
      tags: ['Go', 'Kubernetes', 'CUDA', 'Distributed Mesh'],
      postedAt: '1h ago',
      description: 'Build distributed inference infrastructure for frontier models. Strong systems background required, exposure to CUDA or TPU workloads preferred.',
    },
    {
      id: 'job-03',
      title: 'Data Intelligence & Analytics Lead',
      company: 'MICROSOFT IDC',
      location: 'Hyderabad, Telangana · Hybrid',
      salary: '₹55,000 / month',
      source: 'UNSTOP',
      type: 'Full-time',
      matchScore: 91,
      tags: ['Zod Validation', 'Data Quality', 'Schema Engine', 'Python'],
      postedAt: '2h ago',
      description: 'Lead data quality heuristics, anomaly detection engines, and automated extractor repair protocols for mission-critical web intelligence.',
    },
    {
      id: 'job-04',
      title: 'Full Stack Platform Engineer',
      company: 'FLIPKART COMMERCE',
      location: 'Bengaluru, Karnataka · On-site',
      salary: '₹40,000 / month',
      source: 'NAUKRI.COM',
      type: 'Contract',
      matchScore: 89,
      tags: ['Next.js 14', 'Tailwind CSS', 'Framer Motion', 'TypeScript'],
      postedAt: '4h ago',
      description: 'Build high-performance search and discovery user interfaces with zero-latency caching, live telemetry feeds, and real-time streaming copilots.',
    },
    {
      id: 'job-05',
      title: 'Autonomous Agent Infrastructure Lead',
      company: 'SWIGGY GENAI LABS',
      location: 'Bengaluru, Karnataka · Hybrid',
      salary: '₹50,000 / month',
      source: 'INTERNSHALA LIVE',
      type: 'Full-time',
      matchScore: 94,
      tags: ['Agentic Workflows', 'Redis', 'Node.js', 'LLM Prompt Synthesis'],
      postedAt: '6h ago',
      description: 'Develop resilient self-healing agents capable of diagnosing extractor structural mutations and executing automated browser repair loops.',
    },
    {
      id: 'job-06',
      title: 'Distributed Systems & Platform Engineer',
      company: 'RAZORPAY ENGINEERING',
      location: 'Bengaluru, Karnataka · Remote-first',
      salary: '₹52,000 / month',
      source: 'LINKEDIN INDIA',
      type: 'Full-time',
      matchScore: 92,
      tags: ['Golang', 'Fastify', 'BullMQ', 'PostgreSQL'],
      postedAt: '8h ago',
      description: 'Architect robust payment event streaming pipelines and distributed state machines with 99.999% uptime guarantees across Indian banking gateways.',
    },
  ];

  // 2. Send complete event after a brief delay
  const timer = setTimeout(() => {
    reply.raw.write(`event: complete\ndata: ${JSON.stringify({ jobs: indianJobsPayload, total: indianJobsPayload.length, status: 'nominal', timestamp: new Date().toISOString() })}\n\n`);
  }, 1200);

  request.raw.on('close', () => {
    clearTimeout(timer);
  });
});

// ═══════════════════════════════════════════════
// SEARCH ENDPOINT
// ═══════════════════════════════════════════════

app.post('/api/search', async (request) => {
  const { query } = (request.body as { query?: string }) ?? {};
  return {
    success: true,
    data: {
      query,
      understanding: { role: 'Machine Learning / AI', location: 'Gurgaon', minSalary: '₹30,000' },
      sources: ['Google Jobs', 'Internshala', 'Unstop'],
      results: [
        { title: 'ML Intern', company: 'OpenAI', location: 'Gurgaon', salary: '₹35,000', source: 'Internshala' },
      ],
    },
    error: null,
  };
});

// ═══════════════════════════════════════════════
// ACTION ENDPOINTS — trigger the pipeline manually
// ═══════════════════════════════════════════════

/** Run a scrape via the queue (the real pipeline) */
app.post('/api/scrapers/:id/run', async (request) => {
  const { id } = request.params as { id: string };
  const body = (request.body as { scraperName?: string; targetUrl?: string }) ?? {};

  // Look up scraper info
  const scraper = mockScrapers.find((s) => s.id === id) ?? mockScrapers[0];
  const scraperName = body.scraperName ?? scraper.name;
  const targetUrl = body.targetUrl ?? scraper.targetUrl;

  // Enqueue via BullMQ (triggers the full pipeline)
  const job = await scrapeQueue.add(`manual-scrape-${id}`, {
    scraperId: id,
    scraperName,
    targetUrl,
    collectorId: scraper.brightDataCollectorId,
    triggeredBy: 'manual',
  });

  return {
    success: true,
    data: {
      message: 'Scrape job enqueued via BullMQ',
      jobId: job.id,
      scraperId: id,
      scraperName,
      pipeline: 'Queue → Scraper → Zod Validation → Data Quality → Heal (if needed) → Verify → DB',
    },
    error: null,
  };
});

/** Simulate a broken scraper to test the healing pipeline */
app.post('/api/demo/break-scraper', async () => {
  const scraper = mockScrapers[0];

  // Force a degraded scrape by directly calling the degraded mock
  const result = brightDataService.runScraperDegraded(scraper.name, scraper.targetUrl);
  const evaluation = dataQualityEngine.evaluate(result.rawResponse.jobs);
  const diagnosis = failureAnalyzer.analyze({
    failureType: 'FIELD_DEGRADATION',
    affectedFields: ['salary'],
    evidence: { currentCount: result.rawResponse.jobs.length, baselineCount: 1200, nullRate: 1, duplicateRate: 0.2 },
    baseline: 1200,
  });

  // Enqueue a heal job to trigger the healing pipeline
  const job = await healQueue.add(`demo-heal-${scraper.id}`, {
    scraperId: scraper.id,
    scraperName: scraper.name,
    targetUrl: scraper.targetUrl,
    collectorId: scraper.brightDataCollectorId,
    attemptNumber: 1,
    affectedFields: ['salary'],
    evidence: evaluation.evidence as Record<string, unknown>,
  });

  return {
    success: true,
    data: {
      incident: 'INCIDENT_DETECTED',
      evaluation,
      diagnosis,
      healJobId: job.id,
      prompt: healingPromptBuilder.build({
        attempt: 1,
        affectedFields: ['salary'],
        evidence: { currentCount: 0, baselineCount: 1200 },
      }),
      pipeline: 'Heal Queue → Heal Worker → Bright Data Heal → Approve → Verify → Recovery/Escalate',
    },
    error: null,
  };
});

/** Reset a scraper's circuit breaker */
app.post('/api/scrapers/:id/reset-circuit', async (request) => {
  const { id } = request.params as { id: string };
  const state = circuitBreaker.recordSuccess(id);
  return { success: true, data: { scraperId: id, state }, error: null };
});

// ═══════════════════════════════════════════════
// STARTUP
// ═══════════════════════════════════════════════

async function start() {
  try {
    // Start BullMQ workers
    startScrapeWorker();
    startHealWorker();
    startVerifyWorker();
    logger.info('✅ All BullMQ workers started');

    // Start cron scheduler
    startCronScheduler();
    logger.info('✅ Cron scheduler started');

    // Start Fastify HTTP server
    await app.listen({ port: env.PORT, host: '0.0.0.0' });
    logger.info(`✅ Backend listening on http://localhost:${env.PORT}`);
    logger.info('═══════════════════════════════════════════════');
    logger.info(' Autonomous Self-Healing Scraper — RUNNING');
    logger.info('═══════════════════════════════════════════════');
    logger.info(' Pipeline: Cron → Queue → Scrape → Validate → Quality → Heal → Verify → DB');
    logger.info(`  Cron schedule: ${env.CRON_SCHEDULE}`);
    logger.info(`  Max heal attempts: ${env.MAX_HEAL_ATTEMPTS}`);
    logger.info(`  Bright Data: ${env.BRIGHTDATA_API_KEY ? 'LIVE' : 'MOCK MODE'}`);
    logger.info('═══════════════════════════════════════════════');
  } catch (error) {
    logger.error(error, 'Failed to start server');
    process.exit(1);
  }
}

start();
