import { redis } from './redis';
import crypto from 'crypto';

export function hashIP(ip: string): string {
  return crypto.createHash('sha256').update(ip).digest('hex');
}

export async function checkRateLimit(ipHash: string): Promise<{
  allowed: boolean;
  dailyRemaining: number;
  minuteRemaining: number;
}> {
  const dailyKey = `rate:daily:${ipHash}`;
  const minuteKey = `rate:minute:${ipHash}`;

  const [dailyCount, minuteCount] = await Promise.all([
    redis.get<number>(dailyKey),
    redis.get<number>(minuteKey),
  ]);

  const DAILY_LIMIT = 50;
  const MINUTE_LIMIT = 10;

  const dailyUsed = dailyCount || 0;
  const minuteUsed = minuteCount || 0;

  const allowed = dailyUsed < DAILY_LIMIT && minuteUsed < MINUTE_LIMIT;

  return {
    allowed,
    dailyRemaining: Math.max(0, DAILY_LIMIT - dailyUsed),
    minuteRemaining: Math.max(0, MINUTE_LIMIT - minuteUsed),
  };
}

export async function incrementRateLimit(ipHash: string): Promise<void> {
  const dailyKey = `rate:daily:${ipHash}`;
  const minuteKey = `rate:minute:${ipHash}`;

  const now = new Date();
  const endOfDay = new Date(now);
  endOfDay.setUTCHours(23, 59, 59, 999);
  const dailyTTL = Math.floor((endOfDay.getTime() - now.getTime()) / 1000);

  await Promise.all([
    redis.incr(dailyKey),
    redis.expire(dailyKey, dailyTTL),
    redis.incr(minuteKey),
    redis.expire(minuteKey, 60),
  ]);
}
