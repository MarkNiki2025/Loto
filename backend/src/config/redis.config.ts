import type { RedisConfig } from './types/types.js';

const DEFAULT_REDIS_URL = 'redis://localhost:6379';

export const redisConfig = (): RedisConfig => {
  const url = new URL(process.env.REDIS_URL ?? DEFAULT_REDIS_URL);

  return {
    host: url.hostname,
    port: Number(url.port || 6379),
    password: url.password || undefined,
  };
};
