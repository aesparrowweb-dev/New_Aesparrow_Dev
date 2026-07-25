'use client';

import { LeadForm } from '@/components/lead/lead-form';

/**
 * Contact-page form — now a thin wrapper over the single standardized LeadForm
 * (full variant). Kept as a named export so existing imports do not change.
 */
export function ContactForm() {
  return <LeadForm variant="full" source="contact_page" />;
}
