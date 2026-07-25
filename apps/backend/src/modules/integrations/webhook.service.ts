import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { ConversionEvent, ConversionProvider } from './integrations.types';

/**
 * Generic outbound webhook fan-out.
 *
 * Env: WEBHOOK_URLS — comma-separated list of endpoints. Each receives the raw
 * conversion event as JSON. This is the universal escape hatch: point it at
 * Zapier / Make / n8n / an Odoo automation / a Slack relay to wire the site
 * into anything without writing a dedicated provider.
 */
@Injectable()
export class WebhookService implements ConversionProvider {
  readonly name = 'Outbound webhooks';
  private readonly logger = new Logger(WebhookService.name);

  constructor(private readonly config: ConfigService) {}

  private get urls(): string[] {
    return (this.config.get<string>('WEBHOOK_URLS') ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  isEnabled(): boolean {
    return this.urls.length > 0;
  }

  async send(event: ConversionEvent): Promise<void> {
    const urls = this.urls;
    if (urls.length === 0) return;
    await Promise.all(
      urls.map(async (url) => {
        try {
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event: 'conversion', data: event }),
          });
          if (!res.ok) throw new Error(`Webhook ${res.status}`);
        } catch (err) {
          this.logger.warn(`Webhook ${url} failed (non-fatal): ${(err as Error).message}`);
        }
      }),
    );
  }
}
