'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Save, Plus } from 'lucide-react';
import { adminApi, apiErrorMessage } from '@/lib/admin/api';
import { PageHeader } from '@/components/admin/page-header';

interface Setting {
  id: string;
  key: string;
  value: unknown;
}

function SettingCard({ setting, onSaved }: { setting: Setting; onSaved: () => void }) {
  const [text, setText] = useState(() => JSON.stringify(setting.value, null, 2));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setText(JSON.stringify(setting.value, null, 2));
  }, [setting.value]);

  const save = useMutation({
    mutationFn: async () => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        throw new Error('Value must be valid JSON');
      }
      return adminApi.put(`/admin/site-settings/${encodeURIComponent(setting.key)}`, { value: parsed });
    },
    onSuccess: () => {
      setError(null);
      onSaved();
    },
    onError: (e) => setError((e as Error).message ?? apiErrorMessage(e)),
  });

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-mono text-sm font-medium text-slate-700">{setting.key}</h2>
        <button
          onClick={() => save.mutate()}
          disabled={save.isPending}
          className="inline-flex items-center gap-1.5 rounded-md bg-admin-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-admin-primaryDark disabled:opacity-60"
        >
          {save.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Save
        </button>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        className="mt-3 h-40 w-full rounded-md border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-700 focus:border-admin-primary focus:outline-none"
      />
      {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export default function AdminSettingsPage() {
  const qc = useQueryClient();
  const [newKey, setNewKey] = useState('');

  const query = useQuery({
    queryKey: ['admin-settings'],
    queryFn: async () => (await adminApi.get<Setting[]>('/admin/site-settings')).data,
  });

  const create = useMutation({
    mutationFn: (key: string) => adminApi.put(`/admin/site-settings/${encodeURIComponent(key)}`, { value: {} }),
    onSuccess: () => {
      setNewKey('');
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
    },
  });

  const settings = query.data ?? [];
  const refetch = () => qc.invalidateQueries({ queryKey: ['admin-settings'] });

  return (
    <div>
      <PageHeader title="Site Settings" breadcrumb={['Admin', 'Settings']} />

      <div className="mb-6 flex items-center gap-2">
        <input
          value={newKey}
          onChange={(e) => setNewKey(e.target.value)}
          placeholder="new.setting.key"
          className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none"
        />
        <button
          onClick={() => newKey.trim() && create.mutate(newKey.trim())}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <Plus className="h-4 w-4" /> Add setting
        </button>
      </div>

      {query.isLoading ? (
        <div className="flex justify-center py-12 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {settings.map((s) => (
            <SettingCard key={s.id} setting={s} onSaved={refetch} />
          ))}
          {settings.length === 0 && <p className="text-slate-400">No settings yet.</p>}
        </div>
      )}
    </div>
  );
}
