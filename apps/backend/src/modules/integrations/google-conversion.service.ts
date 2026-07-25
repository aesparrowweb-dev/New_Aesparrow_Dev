import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import type { ConversionEvent, ConversionProvider } from './integrations.types';

/**
 * Google Analytics 4 Measurement Protocol — server-side `generate_lead`.
 *
 * Env: GA4_MEASUREMENT_ID (G-XXXX), GA4_API_SECRET.
 *
 * This records the conversion in GA4 server-side; a GA4 conversion can then be
 * imported into Google Ads as a conversion action for bidding/optimisation.
 * (Direct Google Ads offline conversion upload needs OAuth + a developer token
 * — that heavier seam is documented in docs/integrations.md and can layer on
 * top of this without changing callers.)
 */
@Injectable()
export class GoogleConversionService implements ConversionProvider {
  readonly name = 'Google Analytics 4 (Measurement Protocol)';
  private readonly logger = new Logger(GoogleConversionService.name);

  constructor(private readonly config: ConfigService) {}

  private get measurementId() {
    return this.config.get<string>('GA4_MEASUREMENT_ID');
  }
  private get apiSecret() {
    return this.config.get<string>('GA4_API_SECRET');
  }

  isEnabled(): boolean {
    return Boolean(this.measurementId && this.apiSecret);
  }

  async send(event: ConversionEvent): Promise<void> {
    if (!this.isEnabled()) return;
    try {
      const payload = {
        client_id: event.eventId ?? randomUUID(),
        events: [
          {
            name: event.type === 'newsletter' ? 'sign_up' : 'generate_lead',
            params: {
              currency: event.currency ?? 'USD',
              value: event.value ?? 0,
              method: event.source ?? event.type,
              engagement_time_msec: 1,
            },
          },
        ],
      };
      const res = await fetch(
        `https://www.google-analytics.com/mp/collect?measurement_id=${this.measurementId}&api_secret=${this.apiSecret}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      );
      if (!res.ok) throw new Error(`GA4 MP ${res.status}`);
      this.logger.log(`GA4 MP conversion sent for ${event.email}`);
    } catch (err) {
      this.logger.warn(`GA4 MP send failed (non-fatal): ${(err as Error).message}`);
    }
  }
}
