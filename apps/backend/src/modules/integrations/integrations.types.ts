/**
 * Shared contracts for the outbound marketing / CRM integration layer.
 *
 * Everything here is provider-agnostic. A single {@link ConversionEvent} is
 * fanned out by the ConversionService to every configured destination (Odoo
 * CRM, Meta Conversions API, GA4 Measurement Protocol, generic webhooks), so
 * adding a new channel later means implementing one small service — no changes
 * to the callers (leads, newsletter, job applications).
 */

export type ConversionType = 'lead' | 'newsletter' | 'application';

export interface ConversionEvent {
  /** What happened — drives the event name each provider reports. */
  type: ConversionType;
  email: string;
  name?: string | null;
  phone?: string | null;
  company?: string | null;
  subject?: string | null;
  message?: string | null;
  /** Free-text origin, e.g. "contact_form", "newsletter_footer". */
  source?: string | null;
  /** Monetary value of the conversion for ad-platform ROAS (optional). */
  value?: number;
  currency?: string;
  /** Landing/referring context for attribution. */
  pageUrl?: string | null;
  ip?: string | null;
  userAgent?: string | null;
  /**
   * Stable id shared with the browser pixel so Meta / Google can de-duplicate
   * the browser event and this server event. Defaults to the DB record id.
   */
  eventId?: string;
}

/** One outbound destination. Implementations must never throw to callers. */
export interface ConversionProvider {
  readonly name: string;
  /** True only when the provider has the config it needs to send. */
  isEnabled(): boolean;
  send(event: ConversionEvent): Promise<void>;
}

export interface IntegrationStatus {
  name: string;
  key: string;
  enabled: boolean;
  description: string;
}
