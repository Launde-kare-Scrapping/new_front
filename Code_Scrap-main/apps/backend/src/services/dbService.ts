import { prisma } from '../lib/prisma.js';
import { logger } from '../lib/logger.js';
import type { HealthEvaluation } from '../types.js';
import type { JobRecord } from '../validation/schemas.js';

export class DbService {
  /** Get all scrapers that are not in DEAD_LETTER status */
  async getActiveScrapers() {
    try {
      return await prisma.scraper.findMany({
        where: { status: { not: 'DEAD_LETTER' } },
      });
    } catch (error) {
      logger.warn('Prisma not available — falling back to empty scraper list');
      return [];
    }
  }

  /** Create a new scrape run record */
  async createScrapeRun(data: {
    scraperId: string;
    status: string;
    recordCount?: number;
    validRecordCount?: number;
    invalidRecordCount?: number;
    healthScore?: number;
    error?: string;
    executionMetadata?: Record<string, unknown>;
  }) {
    try {
      return await prisma.scrapeRun.create({ data: data as any });
    } catch (error) {
      logger.warn({ error }, 'Failed to create scrape run in DB');
      return null;
    }
  }

  /** Update a scrape run with results */
  async completeScrapeRun(id: string, data: {
    status: string;
    completedAt?: Date;
    recordCount?: number;
    validRecordCount?: number;
    invalidRecordCount?: number;
    healthScore?: number;
    error?: string;
  }) {
    try {
      return await prisma.scrapeRun.update({ where: { id }, data });
    } catch (error) {
      logger.warn({ error }, 'Failed to update scrape run in DB');
      return null;
    }
  }

  /** Log a health evaluation */
  async createHealthLog(data: {
    scraperId: string;
    scrapeRunId?: string;
    status: string;
    healthScore: number;
    failureType?: string;
    severity?: string;
    affectedFields: string[];
    evidence?: Record<string, unknown>;
    diagnosis?: string;
  }) {
    try {
      return await prisma.healthLog.create({ data: data as any });
    } catch (error) {
      logger.warn({ error }, 'Failed to create health log');
      return null;
    }
  }

  /** Log a healing attempt */
  async createHealingAttempt(data: {
    scraperId: string;
    healthLogId?: string;
    attemptNumber: number;
    prompt: string;
    promptStrategy: string;
    brightDataJobId?: string;
    status: string;
    beforeHealthScore?: number;
  }) {
    try {
      return await prisma.healingAttempt.create({ data });
    } catch (error) {
      logger.warn({ error }, 'Failed to create healing attempt');
      return null;
    }
  }

  /** Update a healing attempt with results */
  async completeHealingAttempt(id: string, data: {
    status: string;
    afterHealthScore?: number;
    failureReason?: string;
    completedAt?: Date;
  }) {
    try {
      return await prisma.healingAttempt.update({ where: { id }, data });
    } catch (error) {
      logger.warn({ error }, 'Failed to update healing attempt');
      return null;
    }
  }

  /** Add a job to the dead letter queue */
  async createDeadLetterJob(data: {
    originalJobId: string;
    scraperId?: string;
    reason: string;
    failureCount: number;
    lastError?: string;
  }) {
    try {
      return await prisma.deadLetterJob.create({ data });
    } catch (error) {
      logger.warn({ error }, 'Failed to create dead letter job');
      return null;
    }
  }

  /** Update scraper health status */
  async updateScraperHealth(scraperId: string, healthScore: number, status: string) {
    try {
      return await prisma.scraper.update({
        where: { id: scraperId },
        data: { healthScore, status, updatedAt: new Date() },
      });
    } catch (error) {
      logger.warn({ error }, 'Failed to update scraper health');
      return null;
    }
  }

  /** Save data quality metrics */
  async saveDataQualityMetrics(data: {
    scraperId: string;
    scrapeRunId?: string;
    metric: string;
    value: number;
    baselineValue?: number;
    deviation?: number;
    status: string;
  }) {
    try {
      return await prisma.dataQualityMetric.create({ data });
    } catch (error) {
      logger.warn({ error }, 'Failed to save data quality metric');
      return null;
    }
  }

  /** Get recent incidents (health logs with failures) */
  async getRecentIncidents(limit = 20) {
    try {
      return await prisma.healthLog.findMany({
        where: { failureType: { not: null } },
        orderBy: { createdAt: 'desc' },
        take: limit,
        include: { scraper: { select: { name: true } } },
      });
    } catch (error) {
      logger.warn('Failed to fetch incidents from DB');
      return [];
    }
  }

  /** Get healing attempts */
  async getHealingAttempts(limit = 20) {
    try {
      return await prisma.healingAttempt.findMany({
        orderBy: { startedAt: 'desc' },
        take: limit,
        include: { scraper: { select: { name: true } } },
      });
    } catch (error) {
      logger.warn('Failed to fetch healing attempts');
      return [];
    }
  }

  /** Get dead letter jobs */
  async getDeadLetterJobs(limit = 20) {
    try {
      return await prisma.deadLetterJob.findMany({
        orderBy: { createdAt: 'desc' },
        take: limit,
        include: { scraper: { select: { name: true } } },
      });
    } catch (error) {
      logger.warn('Failed to fetch dead letter jobs');
      return [];
    }
  }

  /** Get all scrapers with their latest health info */
  async getAllScrapers() {
    try {
      return await prisma.scraper.findMany({
        orderBy: { updatedAt: 'desc' },
      });
    } catch (error) {
      logger.warn('Failed to fetch scrapers');
      return [];
    }
  }

  /** Get scraper by ID with related data */
  async getScraperById(id: string) {
    try {
      return await prisma.scraper.findUnique({
        where: { id },
        include: {
          healthLogs: { orderBy: { createdAt: 'desc' }, take: 5 },
          healingAttempts: { orderBy: { startedAt: 'desc' }, take: 5 },
          dataQualityMetrics: { orderBy: { createdAt: 'desc' }, take: 10 },
        },
      });
    } catch (error) {
      logger.warn({ error }, 'Failed to fetch scraper by id');
      return null;
    }
  }

  /** Get incident (health log) by ID */
  async getIncidentById(id: string) {
    try {
      return await prisma.healthLog.findUnique({
        where: { id },
        include: {
          scraper: { select: { name: true } },
          healingAttempts: { orderBy: { startedAt: 'asc' } },
        },
      });
    } catch (error) {
      logger.warn({ error }, 'Failed to fetch incident by id');
      return null;
    }
  }
}

export const dbService = new DbService();
