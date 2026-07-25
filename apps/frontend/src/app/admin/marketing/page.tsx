'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Save, CheckCircle2 } from 'lucide-react';
import { adminApi, apiErrorMessage } from '@/lib/admin/api';
import { PageHeader } from '@/components/admin/page-header';

interface Tracking {
  gtmId?: string;
  ga4Id?: string;
  googleAdsId?: string;
  googleAdsLeadLabel?: string;
  metaPixelId?: string;
  linkedinPartnerId?: string;
  clarityId?: string;
  consentRequired?: boolean;
}

const FIELDS: { key: keyof Tracking; label: string; placeholder: string; help: string }[] = [
  { key: 'gtmId', label: 'Google Tag Manager ID', placeholder: 'GTM-XXXXXXX', help: 'Container ID. If set, manage GA4/Ads/Pixel tags inside GTM too.' },
  { key: 'ga4Id', label: 'GA4 Measurement ID', placeholder: 'G-XXXXXXXXXX', help: 'Google Analytics 4 property.' },
  { key: 'googleAdsId', label: 'Google Ads ID', placeholder: 'AW-XXXXXXXXX', help: 'Conversion account for Google Ads.' },
  { key: 'googleAdsLeadLabel', label: 'Google Ads lead conversion label', placeholder: 'AbC-D_efG', help: 'Conversion label fired on form submit.' },
  { key: 'metaPixelId', label: 'Meta Pixel ID', placeholder: '000000000000000', help: 'Facebook/Instagram Pixel. Pair with META_CAPI_TOKEN (server) for best match.' },
  { key: 'linkedinPartnerId', label: 'LinkedIn Partner ID', placeholder: '1234567', help: 'LinkedIn Insight Tag — LinkedIn Ads conversion tracking + retargeting.' },
  { key: 'clarityId', label: 'Microsoft Clarity ID', placeholder: 'abcdefghij', help: 'Free heatmaps + session recordings from Microsoft Clarity.' },
];

const inputCls =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20';

export default function AdminMarketingPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState<Tracking>({});
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['admin-tracking'],
    queryFn: async () => {
      try {
        const res = await adminApi.get<{ value: Tracking }>('/admin/site-settings/tracking');
        return res.data.value ?? {};
      } catch {
        return {} as Tracking; // not configured yet
      }
    },
  });

  useEffect(() => {
    if (query.data) setForm(query.data);
  }, [query.data]);

  const save = useMutation({
    mutationFn: async () => adminApi.put('/admin/site-settings/tracking', { value: form }),
    onSuccess: () => {
      setError(null);
      setSaved(true);
      qc.invalidateQueries({ queryKey: ['admin-tracking'] });
      setTimeout(() => setSaved(false), 2500);
    },
    onError: (e) => setError(apiErrorMessage(e)),
  });

  const set = (k: keyof Tracking, v: unknown) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <div>
      <PageHeader title="Marketing & Tracking" breadcrumb={['Marketing', 'Tracking']} />
      <p className="mb-6 max-w-2xl text-sm text-slate-500">
        Configure analytics and ad tracking. IDs are injected into the public site with Google Consent Mode v2. Server-side secrets (Meta CAPI token, GA4 API secret, Odoo, webhooks) live in environment variables — see the Integrations screen.
      </p>

      {query.isLoading ? (
        <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
      ) : (
        <div className="max-w-2xl space-y-5 rounded-xl border border-slate-200 bg-white p-6">
          {FIELDS.map((f) => (
            <div key={f.key}>
              <label className="mb-1 block text-sm font-medium text-slate-700">{f.label}</label>
              <input
                className={inputCls}
                placeholder={f.placeholder}
                value={(form[f.key] as string) ?? ''}
                onChange={(e) => set(f.key, e.target.value)}
              />
              <p className="mt-1 text-xs text-slate-400">{f.help}</p>
            </div>
          ))}

          <label className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 accent-brand-500"
              checked={Boolean(form.consentRequired)}
              onChange={(e) => set('consentRequired', e.target.checked)}
            />
            <span className="text-sm text-slate-700">Require cookie consent (show consent banner, default tags to denied — GDPR)</span>
          </label>

          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => save.mutate()}
              disabled={save.isPending}
              className="inline-flex items-center gap-2 rounded-lg bg-admin-primary px-5 py-2 text-sm font-medium text-white hover:bg-admin-primaryDark disabled:opacity-60"
            >
              {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save
            </button>
            {saved && (
              <span className="inline-flex items-center gap-1 text-sm text-emerald-600">
                <CheckCircle2 className="h-4 w-4" /> Saved
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
