import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import type { ConversionEvent, ConversionProvider } from './integrations.types';

const GRAPH_VERSION = 'v19.0';

/**
 * Meta (Facebook/Instagram) Conversions API — server-side event reporting.
 *
 * Env: META_PIXEL_ID, META_CAPI_TOKEN (and optional META_TEST_EVENT_CODE).
 *
 * Sending Lead/CompleteRegistration server-side (in addition to the browser
 * Pixel) is Meta's recommended setup: it survives ad-blockers and iOS tracking
 * limits and, thanks to a shared `event_id`, is de-duplicated against the
 * browser event. PII (email, phone) is SHA-256 hashed per Meta's spec.
 */
@Injectable()
export class MetaCapiService implements ConversionProvider {
  readonly name = 'Meta Conversions API';
  private readonly logger = new Logger(MetaCapiService.name);

  constructor(private readonly config: ConfigService) {}

  private get pixelId() {
    return this.config.get<string>('META_PIXEL_ID');
  }
  private get token() {
    return this.config.get<string>('META_CAPI_TOKEN');
  }

  isEnabled(): boolean {
    return Boolean(this.pixelId && this.token);
  }

  private static hash(value?: string | null): string | undefined {
    if (!value) return undefined;
    return createHash('sha256').update(value.trim().toLowerCase()).digest('hex');
  }

  private eventName(event: ConversionEvent): string {
    if (event.type === 'newsletter') return 'CompleteRegistration';
    return 'Lead';
  }

  async send(event: ConversionEvent): Promise<void> {
    if (!this.isEnabled()) return;
    try {
      const testCode = this.config.get<string>('META_TEST_EVENT_CODE');
      const payload = {
        data: [
          {
            event_name: this.eventName(event),
            event_time: Math.floor(Date.now() / 1000),
            action_source: 'website',
            event_id: event.eventId,
            event_source_url: event.pageUrl ?? undefined,
            user_data: {
              em: MetaCapiService.hash(event.email),
              ph: MetaCapiService.hash(event.phone),
              client_ip_address: event.ip ?? undefined,
              client_user_agent: event.userAgent ?? undefined,
            },
            custom_data: {
              currency: event.currency ?? 'USD',
              value: event.value ?? 0,
              content_name: event.subject ?? event.source ?? event.type,
            },
          },
        ],
        ...(testCode ? { test_event_code: testCode } : {}),
      };

      const res = await fetch(
        `https://graph.facebook.com/${GRAPH_VERSION}/${this.pixelId}/events?access_token=${this.token}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      );
      if (!res.ok) {
        const body = await res.text();
        throw new Error(`Meta CAPI ${res.status}: ${body.slice(0, 200)}`);
      }
      this.logger.log(`Meta CAPI ${this.eventName(event)} sent for ${event.email}`);
    } catch (err) {
      this.logger.warn(`Meta CAPI send failed (non-fatal): ${(err as Error).message}`);
    }
  }
}
