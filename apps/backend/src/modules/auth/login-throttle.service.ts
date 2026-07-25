import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'crypto';
import { RedisService } from '../../redis/redis.service';

export interface LockState {
  locked: boolean;
  retryAfterSeconds: number;
  failuresEmail: number;
  failuresIp: number;
}

/**
 * Redis-backed brute-force and credential-stuffing protection for the login
 * endpoint. Counts failed credential attempts per email AND per IP within a
 * rolling window; once either crosses the configured threshold the identifier is
 * temporarily locked (auto-unlocks when the counter TTL expires — accounts are
 * NEVER permanently locked). All thresholds are env-configurable. Fails open on
 * a Redis outage so a cache failure can't lock out every admin.
 */
@Injectable()
export class LoginThrottleService {
  constructor(
    private readonly redis: RedisService,
    private readonly config: ConfigService,
  ) {}

  private get max(): number {
    return this.config.get<number>('LOGIN_MAX_ATTEMPTS') ?? 5;
  }
  private get window(): number {
    return this.config.get<number>('LOGIN_ATTEMPT_WINDOW') ?? 900;
  }
  private get lockoutTtl(): number {
    return this.config.get<number>('LOGIN_LOCKOUT_TTL') ?? 900;
  }
  private get delayStep(): number {
    return this.config.get<number>('LOGIN_PROGRESSIVE_DELAY_MS') ?? 300;
  }
  private get delayMax(): number {
    return this.config.get<number>('LOGIN_PROGRESSIVE_DELAY_MAX_MS') ?? 3000;
  }

  /** Hash the identifier so raw emails/IPs are never stored as cache keys. */
  private key(kind: 'email' | 'ip', value: string): string {
    const h = createHash('sha256').update(value.toLowerCase()).digest('hex').slice(0, 32);
    return `login:fail:${kind}:${h}`;
  }

  /** Check current lock state before verifying credentials. */
  async peek(email: string, ip: string): Promise<LockState> {
    const [fe, fi] = await Promise.all([
      this.redis.count(this.key('email', email)),
      this.redis.count(this.key('ip', ip)),
    ]);
    const locked = fe >= this.max || fi >= this.max;
    let retryAfterSeconds = 0;
    if (locked) {
      const [te, ti] = await Promise.all([
        this.redis.ttl(this.key('email', email)),
        this.redis.ttl(this.key('ip', ip)),
      ]);
      retryAfterSeconds = Math.max(te, ti, 1);
    }
    return { locked, retryAfterSeconds, failuresEmail: fe, failuresIp: fi };
  }

  /** Record a failed credential attempt; returns the new lock state. */
  async recordFailure(email: string, ip: string): Promise<LockState> {
    const [fe, fi] = await Promise.all([
      this.redis.incrWithTtl(this.key('email', email), this.window),
      this.redis.incrWithTtl(this.key('ip', ip), this.window),
    ]);
    const reached = fe >= this.max || fi >= this.max;
    if (reached) {
      // Extend the counters to the (usually longer) lockout TTL so the lock holds.
      await Promise.all([
        this.redis.set(this.key('email', email), fe, this.lockoutTtl),
        this.redis.set(this.key('ip', ip), fi, this.lockoutTtl),
      ]);
    }
    return {
      locked: reached,
      retryAfterSeconds: reached ? this.lockoutTtl : 0,
      failuresEmail: fe,
      failuresIp: fi,
    };
  }

  /** Clear counters after a successful login. */
  async reset(email: string, ip: string): Promise<void> {
    await this.redis.del(this.key('email', email), this.key('ip', ip));
  }

  /** Progressive delay (ms) applied after a failure, capped by config. */
  progressiveDelayMs(failures: number): number {
    return Math.min(failures * this.delayStep, this.delayMax);
  }

  async sleep(ms: number): Promise<void> {
    if (ms > 0) await new Promise((r) => setTimeout(r, ms));
  }
}
