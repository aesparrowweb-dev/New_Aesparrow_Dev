import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { ConversionEvent, ConversionProvider } from './integrations.types';

/**
 * Odoo (full ERP) integration seam over the external JSON-RPC API.
 *
 * Configured entirely by environment so no secrets touch the DB or the public
 * settings bundle:
 *   ODOO_URL       e.g. https://mycompany.odoo.com
 *   ODOO_DB        database name
 *   ODOO_USERNAME  login (email)
 *   ODOO_API_KEY   API key / password
 *
 * When those are unset the provider is simply disabled — the site runs exactly
 * as before. When set, website leads are pushed into `crm.lead`. The generic
 * {@link execute} method makes any other model (res.partner, sale.order,
 * account.move, project.task…) reachable for the future ERP work without
 * re-plumbing auth.
 */
@Injectable()
export class OdooService implements ConversionProvider {
  readonly name = 'Odoo CRM';
  private readonly logger = new Logger(OdooService.name);
  private uid: number | null = null;

  constructor(private readonly config: ConfigService) {}

  private get url() {
    return this.config.get<string>('ODOO_URL');
  }
  private get db() {
    return this.config.get<string>('ODOO_DB');
  }
  private get username() {
    return this.config.get<string>('ODOO_USERNAME');
  }
  private get apiKey() {
    return this.config.get<string>('ODOO_API_KEY');
  }

  isEnabled(): boolean {
    return Boolean(this.url && this.db && this.username && this.apiKey);
  }

  /** Low-level JSON-RPC call to Odoo's web service. */
  private async rpc(service: string, method: string, args: unknown[]): Promise<unknown> {
    const res = await fetch(`${this.url}/jsonrpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'call',
        params: { service, method, args },
        id: Date.now(),
      }),
    });
    const json = (await res.json()) as { result?: unknown; error?: { data?: { message?: string } } };
    if (json.error) {
      throw new Error(json.error.data?.message ?? 'Odoo RPC error');
    }
    return json.result;
  }

  /** Authenticate once and cache the uid for subsequent calls. */
  private async authenticate(): Promise<number> {
    if (this.uid) return this.uid;
    const uid = (await this.rpc('common', 'authenticate', [
      this.db,
      this.username,
      this.apiKey,
      {},
    ])) as number | false;
    if (!uid) throw new Error('Odoo authentication failed — check ODOO_* credentials');
    this.uid = uid;
    return uid;
  }

  /**
   * Generic model call, e.g. execute('crm.lead', 'create', [{ ... }]).
   * Exposed for the broader ERP roadmap (partners, invoices, projects…).
   */
  async execute(model: string, method: string, args: unknown[]): Promise<unknown> {
    const uid = await this.authenticate();
    return this.rpc('object', 'execute_kw', [this.db, uid, this.apiKey, model, method, args]);
  }

  async send(event: ConversionEvent): Promise<void> {
    if (!this.isEnabled()) return;
    try {
      await this.execute('crm.lead', 'create', [
        {
          name: event.subject || `Website ${event.type} — ${event.name ?? event.email}`,
          contact_name: event.name ?? undefined,
          email_from: event.email,
          phone: event.phone ?? undefined,
          partner_name: event.company ?? undefined,
          description: this.buildDescription(event),
          type: 'lead',
        },
      ]);
      this.logger.log(`Odoo crm.lead created for ${event.email}`);
    } catch (err) {
      // Fail-soft: never block the public submission on a CRM outage.
      this.logger.warn(`Odoo push failed (non-fatal): ${(err as Error).message}`);
      this.uid = null; // force re-auth next time in case the session expired
    }
  }

  private buildDescription(event: ConversionEvent): string {
    return [
      event.message ? `Message: ${event.message}` : null,
      event.company ? `Company: ${event.company}` : null,
      event.source ? `Source: ${event.source}` : null,
      event.pageUrl ? `Page: ${event.pageUrl}` : null,
    ]
      .filter(Boolean)
      .join('\n');
  }
}
