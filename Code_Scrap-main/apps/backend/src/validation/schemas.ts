import { z } from 'zod';

/** Schema for a single scraped job record */
export const JobRecordSchema = z.object({
  title: z.string().min(1, 'Job title is required'),
  company: z.string().min(1, 'Company name is required'),
  location: z.string().min(1, 'Location is required'),
  salary: z.string().optional(),
  stipend: z.string().optional(),
  type: z.string().optional(),
  url: z.string().url().optional(),
  postedAt: z.string().optional(),
});

export type JobRecord = z.infer<typeof JobRecordSchema>;

/** Schema for a batch of scraped jobs */
export const ScrapedBatchSchema = z.object({
  jobs: z.array(JobRecordSchema).min(1, 'At least one job record is required'),
});

export type ScrapedBatch = z.infer<typeof ScrapedBatchSchema>;

/** Schema for the raw Bright Data scraper response */
export const BrightDataResponseSchema = z.object({
  jobs: z.array(z.record(z.unknown())).optional().default([]),
});
