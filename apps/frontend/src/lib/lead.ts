/**
 * Central lead-generation config + analytics hooks.
 * One source of truth for the WhatsApp Business number, call line, email, and
 * the default pre-filled WhatsApp message used across every CTA on the site.
 */
export const CONTACT = {
  whatsapp: '917597705225', // WhatsApp Business (click-to-chat, no + or spaces)
  phone: '+917597705225', // call line (same as WhatsApp/contact)
  email: 'info@aesparrow.com',
} as const;

export const WHATSAPP_DEFAULT_MESSAGE =
  "Hello Aesparrow Team, I visited your website and I'm interested in your cybersecurity services. Please help me understand your offerings and pricing.";

/** Build an official WhatsApp click-to-chat URL with a pre-filled message. */
export function whatsappUrl(message: string = WHATSAPP_DEFAULT_MESSAGE): string {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const telUrl = `tel:${CONTACT.phone}`;
export const mailtoUrl = `mailto:${CONTACT.email}`;

export type LeadEventName =
  | 'whatsapp_click'
  | 'call_click'
  | 'email_click'
  | 'contact_form_submit'
  | 'newsletter_submit'
  | 'popup_open'
  | 'popup_close'
  | 'cta_click'
  | 'book_consultation_click'
  | 'company_profile_download';

/**
 * Analytics-ready event dispatch. Pushes to GTM's dataLayer and forwards to
 * GA4 (gtag), Meta Pixel (fbq) and Microsoft Clarity if present — so wiring any
 * of those later needs zero code changes here.
 */
export function trackEvent(event: LeadEventName, params: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as {
    dataLayer?: unknown[];
    gtag?: (...a: unknown[]) => void;
    fbq?: (...a: unknown[]) => void;
    clarity?: (...a: unknown[]) => void;
  };
  try {
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event, ...params });
    if (typeof w.gtag === 'function') w.gtag('event', event, params);
    if (typeof w.fbq === 'function') w.fbq('trackCustom', event, params);
    if (typeof w.clarity === 'function') w.clarity('event', event);
  } catch {
    /* analytics must never break UX */
  }
}
