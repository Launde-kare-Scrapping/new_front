import IORedis from 'ioredis';
import { env } from '../config.js';

/** Shared Redis connection for all BullMQ queues and workers */
export const redisConnection = new (IORedis as unknown as typeof IORedis.default)(env.REDIS_URL, {
  maxRetriesPerRequest: null,    // required by BullMQ
  enableReadyCheck: false,       // faster startup
  retryStrategy(times: number) {
    const delay = Math.min(times * 200, 5000);
    return delay;
  },
});

redisConnection.on('error', (err: Error) => {
  console.error('[Redis] Connection error:', err.message);
});

redisConnection.on('connect', () => {
  console.log('[Redis] Connected to', env.REDIS_URL);
});
