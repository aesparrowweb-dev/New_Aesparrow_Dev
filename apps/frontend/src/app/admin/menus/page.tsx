'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Trash2, Plus } from 'lucide-react';
import { adminApi, apiErrorMessage } from '@/lib/admin/api';
import { PageHeader } from '@/components/admin/page-header';

interface MenuItem { id: string; label: string; url: string; displayOrder: number }
interface Menu { id: string; location: string; title: string; items: MenuItem[] }

function MenuCard({ menu, onChange }: { menu: Menu; onChange: () => void }) {
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  const addItem = useMutation({
    mutationFn: () =>
      adminApi.post(`/admin/menus/${menu.id}/items`, {
        label,
        url,
        displayOrder: menu.items.length + 1,
      }),
    onSuccess: () => {
      setLabel('');
      setUrl('');
      onChange();
    },
    onError: (e) => setError(apiErrorMessage(e)),
  });

  const removeItem = useMutation({
    mutationFn: (itemId: string) => adminApi.delete(`/admin/menus/items/${itemId}`),
    onSuccess: onChange,
    onError: (e) => setError(apiErrorMessage(e)),
  });

  const sorted = [...menu.items].sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-slate-700">{menu.title}</h2>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-500">{menu.location}</span>
      </div>

      <ul className="mt-4 divide-y divide-slate-100">
        {sorted.map((item) => (
          <li key={item.id} className="flex items-center justify-between py-2">
            <div>
              <span className="text-sm font-medium text-slate-700">{item.label}</span>
              <span className="ml-2 text-xs text-slate-400">{item.url}</span>
            </div>
            <button onClick={() => removeItem.mutate(item.id)} className="text-rose-500 hover:text-rose-700" aria-label="Remove">
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
        {sorted.length === 0 && <li className="py-2 text-sm text-slate-400">No items.</li>}
      </ul>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
        <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Label" className="w-28 rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-admin-primary focus:outline-none" />
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="/path" className="w-36 rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-admin-primary focus:outline-none" />
        <button
          onClick={() => label && url && addItem.mutate()}
          disabled={addItem.isPending}
          className="inline-flex items-center gap-1 rounded-md bg-admin-primary px-3 py-1.5 text-sm font-medium text-white hover:bg-admin-primaryDark disabled:opacity-60"
        >
          {addItem.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
          Add
        </button>
      </div>
      {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export default function AdminMenusPage() {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ['admin-menus'],
    queryFn: async () => (await adminApi.get<Menu[]>('/admin/menus')).data,
  });

  const refetch = () => qc.invalidateQueries({ queryKey: ['admin-menus'] });
  const menus = query.data ?? [];

  return (
    <div>
      <PageHeader title="Menus" breadcrumb={['Admin', 'Menus']} />
      {query.isLoading ? (
        <div className="flex justify-center py-12 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {menus.map((m) => (
            <MenuCard key={m.id} menu={m} onChange={refetch} />
          ))}
          {menus.length === 0 && <p className="text-slate-400">No menus configured.</p>}
        </div>
      )}
    </div>
  );
}
