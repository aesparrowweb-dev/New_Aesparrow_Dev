import { Injectable, Logger } from '@nestjs/common';
import { OdooService } from './odoo.service';
import { MetaCapiService } from './meta-capi.service';
import { GoogleConversionService } from './google-conversion.service';
import { WebhookService } from './webhook.service';
import type { ConversionEvent, ConversionProvider, IntegrationStatus } from './integrations.types';

/**
 * Single entry point the rest of the app calls when a conversion happens
 * (a lead is submitted, a newsletter sign-up, a job application). It fans the
 * event out to every configured destination in parallel. Each provider is
 * fail-soft, and the whole thing is fire-and-forget from the caller's point of
 * view, so marketing plumbing can never slow down or break a public form.
 */
@Injectable()
export class ConversionService {
  private readonly logger = new Logger(ConversionService.name);
  private readonly providers: ConversionProvider[];

  constructor(
    private readonly odoo: OdooService,
    private readonly meta: MetaCapiService,
    private readonly google: GoogleConversionService,
    private readonly webhooks: WebhookService,
  ) {
    this.providers = [this.odoo, this.meta, this.google, this.webhooks];
  }

  /** Fire-and-forget. Await internally so tests can assert, but callers needn't. */
  async record(event: ConversionEvent): Promise<void> {
    const active = this.providers.filter((p) => p.isEnabled());
    if (active.length === 0) return;
    await Promise.allSettled(active.map((p) => p.send(event)));
  }

  /** For the admin Integrations screen: which channels are live. */
  status(): IntegrationStatus[] {
    return [
      {
        name: this.odoo.name,
        key: 'odoo',
        enabled: this.odoo.isEnabled(),
        description: 'Push website leads into Odoo CRM (crm.lead). Full ERP calls available.',
      },
      {
        name: this.meta.name,
        key: 'meta',
        enabled: this.meta.isEnabled(),
        description: 'Server-side Lead / CompleteRegistration events for Meta Ads.',
      },
      {
        name: this.google.name,
        key: 'ga4',
        enabled: this.google.isEnabled(),
        description: 'Server-side generate_lead / sign_up conversions for GA4 & Google Ads.',
      },
      {
        name: this.webhooks.name,
        key: 'webhooks',
        enabled: this.webhooks.isEnabled(),
        description: 'Relay conversions to Zapier / Make / n8n / custom endpoints.',
      },
    ];
  }
}
