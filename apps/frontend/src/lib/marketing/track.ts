'use client';

/**
 * Client-side conversion tracking helpers. These push to the GTM dataLayer and
 * call gtag / fbq directly when present, so the same call feeds Google Ads,
 * GA4, and Meta Ads at once. All calls are safe no-ops when the tags aren't
 * configured, so pages can call them unconditionally.
 *
 * A shared `eventId` is passed to Meta so the browser Pixel event de-duplicates
 * against the server-side Conversions API event (fired by the backend).
 */

interface MktConfig {
  googleAdsId?: string;
  googleAdsLeadLabel?: string;
  metaPixelId?: string;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    __AES_MKT?: MktConfig;
  }
}

function cfg(): MktConfig {
  return (typeof window !== 'undefined' && window.__AES_MKT) || {};
}

function pushDataLayer(event: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(event);
}

export interface ConversionPayload {
  email?: string;
  value?: number;
  currency?: string;
  eventId?: string;
  label?: string;
}

/** Generic conversion — fans out to dataLayer, Google Ads, and Meta Pixel. */
export function trackConversion(name: string, metaEvent: string, payload: ConversionPayload = {}) {
  const { googleAdsId, googleAdsLeadLabel, metaPixelId } = cfg();
  const currency = payload.currency ?? 'USD';
  const value = payload.value ?? 0;

  pushDataLayer({ event: name, value, currency, ...(payload.email ? { user_email: payload.email } : {}) });

  // Google Ads conversion (needs an ID + a conversion label).
  const label = payload.label ?? googleAdsLeadLabel;
  if (typeof window !== 'undefined' && window.gtag && googleAdsId && label) {
    window.gtag('event', 'conversion', {
      send_to: `${googleAdsId}/${label}`,
      value,
      currency,
    });
  }

  // Meta Pixel — shared eventId de-duplicates with the server CAPI event.
  if (typeof window !== 'undefined' && window.fbq && metaPixelId) {
    window.fbq('track', metaEvent, { value, currency }, payload.eventId ? { eventID: payload.eventId } : undefined);
  }
}

export function trackLead(payload: ConversionPayload = {}) {
  trackConversion('generate_lead', 'Lead', payload);
}

export function trackContact(payload: ConversionPayload = {}) {
  trackConversion('contact', 'Contact', payload);
}

export function trackNewsletterSignup(payload: ConversionPayload = {}) {
  trackConversion('sign_up', 'CompleteRegistration', payload);
}

export function trackViewContent(name: string) {
  pushDataLayer({ event: 'view_content', content_name: name });
  if (typeof window !== 'undefined' && window.fbq && cfg().metaPixelId) {
    window.fbq('track', 'ViewContent', { content_name: name });
  }
}
