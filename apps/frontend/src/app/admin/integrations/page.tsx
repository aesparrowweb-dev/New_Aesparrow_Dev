'use client';

import { useQuery } from '@tanstack/react-query';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { adminApi } from '@/lib/admin/api';
import { PageHeader } from '@/components/admin/page-header';

interface IntegrationStatus {
  name: string;
  key: string;
  enabled: boolean;
  description: string;
}

const ENV_HINTS: Record<string, string> = {
  odoo: 'ODOO_URL, ODOO_DB, ODOO_USERNAME, ODOO_API_KEY',
  meta: 'META_PIXEL_ID, META_CAPI_TOKEN',
  ga4: 'GA4_MEASUREMENT_ID, GA4_API_SECRET',
  webhooks: 'WEBHOOK_URLS (comma-separated)',
};

export default function AdminIntegrationsPage() {
  const query = useQuery({
    queryKey: ['admin-integrations'],
    queryFn: async () => (await adminApi.get<{ integrations: IntegrationStatus[] }>('/admin/integrations/status')).data.integrations,
  });

  return (
    <div>
      <PageHeader title="Integrations" breadcrumb={['Marketing', 'Integrations']} />
      <p className="mb-6 max-w-2xl text-sm text-slate-500">
        Outbound CRM and ad-platform integrations. These fire automatically when a lead or newsletter sign-up comes in — Odoo CRM push, Meta Conversions API, GA4 server-side conversions, and generic webhooks. Credentials are set via environment variables (never stored in the database) and the app runs fine with any of them unset.
      </p>

      {query.isLoading ? (
        <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {(query.data ?? []).map((it) => (
            <div key={it.key} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-medium text-slate-800">{it.name}</h2>
                {it.enabled ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Enabled
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                    <XCircle className="h-3.5 w-3.5" /> Not configured
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-slate-500">{it.description}</p>
              {ENV_HINTS[it.key] && (
                <p className="mt-3 rounded-md bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-500">
                  {ENV_HINTS[it.key]}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
