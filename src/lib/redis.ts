import { Redis } from '@upstash/redis';

let redis: Redis;

if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  // Production: Upstash Redis
  redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });
} else {
  // Development: Local Redis
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
  redis = new Redis({
    url: redisUrl,
  });
}

export { redis };
