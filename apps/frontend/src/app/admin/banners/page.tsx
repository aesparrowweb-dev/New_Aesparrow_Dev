'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Save, Plus } from 'lucide-react';
import { adminApi, apiErrorMessage } from '@/lib/admin/api';
import { PageHeader } from '@/components/admin/page-header';

interface Banner {
  key: string;
  title: string | null;
  subtitle: string | null;
  description: string | null;
  bannerImageUrl: string | null;
}

const inputClass = 'w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none';

function BannerCard({ banner, onSaved }: { banner: Banner; onSaved: () => void }) {
  const [form, setForm] = useState(banner);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setForm(banner), [banner]);

  const save = useMutation({
    mutationFn: () =>
      adminApi.put(`/admin/banners/${encodeURIComponent(banner.key)}`, {
        title: form.title ?? '',
        subtitle: form.subtitle ?? '',
        description: form.description ?? '',
        bannerImageUrl: form.bannerImageUrl ?? '',
      }),
    onSuccess: () => {
      setError(null);
      onSaved();
    },
    onError: (e) => setError(apiErrorMessage(e)),
  });

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-mono text-sm font-medium text-slate-700">{banner.key}</h2>
        <button
          onClick={() => save.mutate()}
          disabled={save.isPending}
          className="inline-flex items-center gap-1.5 rounded-md bg-admin-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-admin-primaryDark disabled:opacity-60"
        >
          {save.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Save
        </button>
      </div>
      <div className="mt-3 space-y-2">
        <input className={inputClass} placeholder="Eyebrow / subtitle" value={form.subtitle ?? ''} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
        <input className={inputClass} placeholder="Title" value={form.title ?? ''} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea className={`${inputClass} min-h-[80px]`} placeholder="Description" value={form.description ?? ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input className={inputClass} placeholder="Background image URL" value={form.bannerImageUrl ?? ''} onChange={(e) => setForm({ ...form, bannerImageUrl: e.target.value })} />
      </div>
      {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export default function AdminBannersPage() {
  const qc = useQueryClient();
  const [newKey, setNewKey] = useState('');

  const query = useQuery({
    queryKey: ['admin-banners'],
    queryFn: async () => (await adminApi.get<Banner[]>('/admin/banners')).data,
  });

  const create = useMutation({
    mutationFn: (key: string) => adminApi.put(`/admin/banners/${encodeURIComponent(key)}`, { title: '' }),
    onSuccess: () => {
      setNewKey('');
      qc.invalidateQueries({ queryKey: ['admin-banners'] });
    },
  });

  const banners = query.data ?? [];
  const refetch = () => qc.invalidateQueries({ queryKey: ['admin-banners'] });

  return (
    <div>
      <PageHeader title="Banners" breadcrumb={['Admin', 'Banners']} />
      <p className="mb-4 text-sm text-slate-500">
        Keyed hero blocks (e.g. <span className="font-mono">home_hero</span>) drive page headers. Leave
        fields blank to fall back to defaults.
      </p>

      <div className="mb-6 flex items-center gap-2">
        <input value={newKey} onChange={(e) => setNewKey(e.target.value)} placeholder="new_banner_key" className={`${inputClass} max-w-xs`} />
        <button
          onClick={() => newKey.trim() && create.mutate(newKey.trim().toLowerCase())}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <Plus className="h-4 w-4" /> Add banner
        </button>
      </div>

      {query.isLoading ? (
        <div className="flex justify-center py-12 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {banners.map((b) => (
            <BannerCard key={b.key} banner={b} onSaved={refetch} />
          ))}
          {banners.length === 0 && <p className="text-slate-400">No banners configured.</p>}
        </div>
      )}
    </div>
  );
}
