import { env, isBrightDataConfigured } from '../config.js';
import { logger } from '../lib/logger.js';

interface ScrapeResult {
  ok: boolean;
  jobId: string;
  rawResponse: { jobs: Record<string, unknown>[] };
  metadata: { scraperName: string; targetUrl: string; status: string };
}

interface HealResult {
  ok: boolean;
  jobId: string;
  message: string;
  prompt: string;
}

/** Mock data for development when no Bright Data API key is configured */
const MOCK_JOBS = [
  { title: 'ML Intern', company: 'OpenAI', location: 'Gurgaon', salary: '₹30,000/month' },
  { title: 'AI Internship', company: 'Google', location: 'Gurgaon', salary: '₹35,000/month' },
  { title: 'Data Science Intern', company: 'Microsoft', location: 'Hyderabad', salary: '₹40,000/month' },
  { title: 'Backend Developer', company: 'Amazon', location: 'Bangalore', salary: '₹45,000/month' },
  { title: 'Full Stack Intern', company: 'Meta', location: 'Gurgaon', salary: '₹38,000/month' },
];

/** Simulated degraded data (missing fields) for testing the healing pipeline */
const MOCK_DEGRADED_JOBS = [
  { title: 'ML Intern', company: '', location: 'Gurgaon', salary: '' },
  { title: '', company: 'Google', location: '', salary: '₹35,000/month' },
  { title: 'Data Science Intern', company: 'Microsoft', location: 'Hyderabad' },
];

export class BrightDataService {
  private useMock: boolean;

  constructor() {
    this.useMock = !isBrightDataConfigured;
    if (this.useMock) {
      logger.info('BrightData: Running in MOCK mode (no API key configured)');
    }
  }

  async runScraper(scraperName: string, targetUrl: string): Promise<ScrapeResult> {
    if (this.useMock) {
      return this.mockRunScraper(scraperName, targetUrl);
    }

    try {
      const response = await fetch(`${env.BRIGHTDATA_API_URL}/dca/trigger`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.BRIGHTDATA_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          collector: scraperName,
          url: targetUrl,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        logger.error({ status: response.status, errorText }, 'Bright Data API error');
        return {
          ok: false,
          jobId: `failed-${Date.now()}`,
          rawResponse: { jobs: [] },
          metadata: { scraperName, targetUrl, status: 'error' },
        };
      }

      const data = await response.json() as { snapshot_id?: string; data?: Record<string, unknown>[] };
      return {
        ok: true,
        jobId: data.snapshot_id ?? `bright-${Date.now()}`,
        rawResponse: { jobs: data.data ?? [] },
        metadata: { scraperName, targetUrl, status: 'success' },
      };
    } catch (error) {
      logger.error({ error }, 'Bright Data API request failed');
      return {
        ok: false,
        jobId: `error-${Date.now()}`,
        rawResponse: { jobs: [] },
        metadata: { scraperName, targetUrl, status: 'error' },
      };
    }
  }

  async healScraper(scraperName: string, prompt: string): Promise<HealResult> {
    if (this.useMock) {
      logger.info({ scraperName }, 'MOCK: Healing scraper');
      return {
        ok: true,
        jobId: `heal-${Date.now()}`,
        message: `[MOCK] Healing started for ${scraperName}`,
        prompt,
      };
    }

    try {
      const response = await fetch(`${env.BRIGHTDATA_API_URL}/dca/heal`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.BRIGHTDATA_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ collector: scraperName, prompt }),
      });

      const data = await response.json() as { job_id?: string };
      return {
        ok: response.ok,
        jobId: data.job_id ?? `heal-${Date.now()}`,
        message: `Healing started for ${scraperName}`,
        prompt,
      };
    } catch (error) {
      logger.error({ error }, 'Bright Data heal request failed');
      return { ok: false, jobId: `heal-error-${Date.now()}`, message: 'Heal request failed', prompt };
    }
  }

  async approveHealing(jobId: string) {
    if (this.useMock) {
      logger.info({ jobId }, 'MOCK: Healing approved');
      return { ok: true, jobId, approved: true };
    }

    try {
      const response = await fetch(`${env.BRIGHTDATA_API_URL}/dca/approve/${jobId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${env.BRIGHTDATA_API_KEY}` },
      });
      return { ok: response.ok, jobId, approved: response.ok };
    } catch (error) {
      logger.error({ error }, 'Bright Data approve failed');
      return { ok: false, jobId, approved: false };
    }
  }

  async getJobStatus(jobId: string) {
    if (this.useMock) {
      return { jobId, status: 'completed' };
    }

    try {
      const response = await fetch(`${env.BRIGHTDATA_API_URL}/dca/status/${jobId}`, {
        headers: { 'Authorization': `Bearer ${env.BRIGHTDATA_API_KEY}` },
      });
      const data = await response.json() as { status?: string };
      return { jobId, status: data.status ?? 'unknown' };
    } catch (error) {
      return { jobId, status: 'error' };
    }
  }

  /** Mock scraper that randomly returns healthy or degraded data */
  private mockRunScraper(scraperName: string, targetUrl: string): ScrapeResult {
    // 20% chance of returning degraded data to test healing pipeline
    const isDegraded = Math.random() < 0.2;
    const jobs = isDegraded ? MOCK_DEGRADED_JOBS : MOCK_JOBS;

    logger.info({ scraperName, isDegraded, jobCount: jobs.length }, 'MOCK: Scraper run');

    return {
      ok: true,
      jobId: `mock-${Date.now()}`,
      rawResponse: { jobs },
      metadata: { scraperName, targetUrl, status: isDegraded ? 'degraded' : 'success' },
    };
  }

  /** Force degraded data — used by the demo/break endpoint */
  runScraperDegraded(scraperName: string, targetUrl: string): ScrapeResult {
    return {
      ok: true,
      jobId: `mock-degraded-${Date.now()}`,
      rawResponse: { jobs: MOCK_DEGRADED_JOBS },
      metadata: { scraperName, targetUrl, status: 'degraded' },
    };
  }
}
