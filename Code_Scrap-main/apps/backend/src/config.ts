import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  DATABASE_URL: z.string().default('postgresql://postgres:postgres@localhost:5432/self_healing_scraper'),
  DISCORD_WEBHOOK_URL: z.string().optional(),
  BRIGHTDATA_API_URL: z.string().default('https://api.brightdata.com'),
  BRIGHTDATA_API_KEY: z.string().optional().default(''),
  CRON_SCHEDULE: z.string().default('*/30 * * * *'),
  MAX_HEAL_ATTEMPTS: z.coerce.number().default(3),
});

export const env = envSchema.parse(process.env);

/** True when a real Bright Data key is configured */
export const isBrightDataConfigured = Boolean(env.BRIGHTDATA_API_KEY && env.BRIGHTDATA_API_KEY.length > 0);
