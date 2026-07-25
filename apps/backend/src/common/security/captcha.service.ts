import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface RecaptchaResponse {
  success?: boolean;
  score?: number;
  action?: string;
  'error-codes'?: string[];
}

/**
 * Pluggable CAPTCHA verification for public form submissions and login.
 *
 * Primary provider is **Google reCAPTCHA v3** (invisible, score-based): set
 * `RECAPTCHA_SECRET_KEY` (and optionally `RECAPTCHA_MIN_SCORE`, default 0.5).
 * The token is verified with Google, and the request is accepted only when
 * `success` is true, the score clears the threshold, and — when provided — the
 * action matches.
 *
 * Backward-compatible with a generic hCaptcha/reCAPTCHA-v2 endpoint via the
 * older `CAPTCHA_SECRET` + `CAPTCHA_VERIFY_URL` (boolean success only).
 *
 * If nothing is configured the check is disabled (returns true) — handy for
 * local dev — and it **fails closed** on any error when enabled.
 */
@Injectable()
export class CaptchaService {
  private readonly logger = new Logger(CaptchaService.name);
  private static readonly RECAPTCHA_URL = 'https://www.google.com/recaptcha/api/siteverify';

  constructor(private readonly config: ConfigService) {}

  private get recaptchaSecret(): string | undefined {
    return this.config.get<string>('RECAPTCHA_SECRET_KEY');
  }
  private get legacySecret(): string | undefined {
    return this.config.get<string>('CAPTCHA_SECRET');
  }
  private get minScore(): number {
    return this.config.get<number>('RECAPTCHA_MIN_SCORE') ?? 0.5;
  }

  private get recaptchaV2Secret(): string | undefined {
    return this.config.get<string>('RECAPTCHA_V2_SECRET_KEY');
  }

  /** Whether an optional reCAPTCHA v2 (checkbox) fallback is configured. */
  get v2Enabled(): boolean {
    return Boolean(this.recaptchaV2Secret);
  }

  get enabled(): boolean {
    return Boolean(this.recaptchaSecret || this.legacySecret);
  }

  /**
   * Verify a reCAPTCHA v2 (checkbox) token. Used as the fallback challenge when
   * the invisible v3 score is inconclusive. Returns false if v2 isn't configured
   * or the token is missing/invalid. Fails closed on error.
   */
  async verifyV2(token?: string): Promise<boolean> {
    if (!this.v2Enabled || !token) return false;
    try {
      const body = new URLSearchParams({ secret: this.recaptchaV2Secret!, response: token });
      const res = await fetch(CaptchaService.RECAPTCHA_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
      const data = (await res.json()) as RecaptchaResponse;
      if (data.success !== true) {
        this.logger.warn(`reCAPTCHA v2 rejected: ${(data['error-codes'] ?? []).join(', ')}`);
        return false;
      }
      return true;
    } catch (err) {
      this.logger.warn(`reCAPTCHA v2 verification error: ${(err as Error).message}`);
      return false;
    }
  }

  /**
   * @param token   the client-side captcha token
   * @param action  expected reCAPTCHA v3 action (e.g. 'login', 'contact')
   */
  async verify(token?: string, action?: string): Promise<boolean> {
    if (!this.enabled) return true; // disabled → allow (dev)
    if (!token) return false;

    return this.recaptchaSecret
      ? this.verifyRecaptchaV3(token, action)
      : this.verifyLegacy(token);
  }

  private async verifyRecaptchaV3(token: string, action?: string): Promise<boolean> {
    try {
      const body = new URLSearchParams({ secret: this.recaptchaSecret!, response: token });
      const res = await fetch(CaptchaService.RECAPTCHA_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
      const data = (await res.json()) as RecaptchaResponse;

      if (data.success !== true) {
        this.logger.warn(`reCAPTCHA rejected: ${(data['error-codes'] ?? []).join(', ')}`);
        return false;
      }
      if (typeof data.score === 'number' && data.score < this.minScore) {
        this.logger.warn(`reCAPTCHA low score ${data.score} (< ${this.minScore})`);
        return false;
      }
      if (action && data.action && data.action !== action) {
        this.logger.warn(`reCAPTCHA action mismatch: expected ${action}, got ${data.action}`);
        return false;
      }
      return true;
    } catch (err) {
      this.logger.warn(`reCAPTCHA verification error: ${(err as Error).message}`);
      return false;
    }
  }

  private async verifyLegacy(token: string): Promise<boolean> {
    const url = this.config.get<string>('CAPTCHA_VERIFY_URL') ?? 'https://hcaptcha.com/siteverify';
    try {
      const body = new URLSearchParams({ secret: this.legacySecret!, response: token });
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
      const data = (await res.json()) as { success?: boolean };
      return data.success === true;
    } catch (err) {
      this.logger.warn(`CAPTCHA verification failed: ${(err as Error).message}`);
      return false;
    }
  }
}
