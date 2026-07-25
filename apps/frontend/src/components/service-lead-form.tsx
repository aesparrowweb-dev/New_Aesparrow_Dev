'use client';

import { LeadForm } from '@/components/lead/lead-form';

/**
 * Compact lead form for service landing pages — a thin wrapper over the single
 * standardized LeadForm (compact variant), pre-filled with the page's service.
 */
export function ServiceLeadForm({ service }: { service: string }) {
  return <LeadForm variant="compact" service={service} source="service_page" />;
}
