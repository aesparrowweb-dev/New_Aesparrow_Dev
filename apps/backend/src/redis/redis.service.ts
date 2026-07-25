import { Inject, Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from './redis.constants';

/**
 * Thin caching facade over ioredis. Provides JSON get/set, a `wrap` helper for
 * read-through caching, and prefix-based invalidation so a write to a resource
 * can clear all of its cached list/detail variants. All operations fail soft —
 * a Redis outage degrades to cache-misses, never an API error.
 */
@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);

  constructor(@Inject(REDIS_CLIENT) private readonly client: Redis) {}

  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await this.client.get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch (err) {
      this.logger.warn(`cache get failed for ${key}: ${(err as Error).message}`);
      return null;
    }
  }

  async set(key: string, value: unknown, ttlSeconds = 60): Promise<void> {
    try {
      await this.client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (err) {
      this.logger.warn(`cache set failed for ${key}: ${(err as Error).message}`);
    }
  }

  /** Read-through cache: returns cached value or computes, stores, and returns it. */
  async wrap<T>(key: string, ttlSeconds: number, producer: () => Promise<T>): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;
    const fresh = await producer();
    await this.set(key, fresh, ttlSeconds);
    return fresh;
  }

  /** Atomically increment a counter, setting its TTL on first hit. Returns the
   *  new count (0 if Redis is unavailable — callers treat 0 as "no lockout"). */
  async incrWithTtl(key: string, ttlSeconds: number): Promise<number> {
    try {
      const count = await this.client.incr(key);
      if (count === 1) await this.client.expire(key, ttlSeconds);
      return count;
    } catch (err) {
      this.logger.warn(`incr failed for ${key}: ${(err as Error).message}`);
      return 0;
    }
  }

  /** Current integer value of a counter key (0 when absent/unavailable). */
  async count(key: string): Promise<number> {
    try {
      const raw = await this.client.get(key);
      return raw ? parseInt(raw, 10) || 0 : 0;
    } catch {
      return 0;
    }
  }

  /** Remaining TTL in seconds for a key (-1 no expiry, -2 missing). */
  async ttl(key: string): Promise<number> {
    try {
      return await this.client.ttl(key);
    } catch {
      return -2;
    }
  }

  async del(...keys: string[]): Promise<void> {
    try {
      if (keys.length) await this.client.del(...keys);
    } catch (err) {
      this.logger.warn(`del failed: ${(err as Error).message}`);
    }
  }

  /** Deletes every key under a namespace prefix, e.g. "blog:". */
  async invalidatePrefix(prefix: string): Promise<void> {
    try {
      const stream = this.client.scanStream({ match: `${prefix}*`, count: 100 });
      const pipeline = this.client.pipeline();
      let count = 0;
      for await (const keys of stream) {
        for (const key of keys as string[]) {
          pipeline.del(key);
          count++;
        }
      }
      if (count > 0) await pipeline.exec();
    } catch (err) {
      this.logger.warn(`cache invalidate failed for ${prefix}: ${(err as Error).message}`);
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.quit().catch(() => undefined);
  }
}
