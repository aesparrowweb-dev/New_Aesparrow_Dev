'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Trash2 } from 'lucide-react';
import { adminApi, apiErrorMessage } from '@/lib/admin/api';
import { PageHeader } from '@/components/admin/page-header';

interface Subscriber {
  id: string;
  email: string;
  status: string;
  source: string | null;
  createdAt: string;
}
interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
}

export default function AdminNewsletterPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['admin-newsletter', page],
    queryFn: async () => (await adminApi.get<Paginated<Subscriber>>(`/admin/newsletter?page=${page}&pageSize=15`)).data,
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.delete(`/admin/newsletter/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-newsletter'] }),
    onError: (e) => setError(apiErrorMessage(e)),
  });

  const subs = query.data?.data ?? [];

  return (
    <div>
      <PageHeader title="Newsletter" breadcrumb={['Admin', 'Newsletter']} />
      {error && <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Source</th>
              <th className="px-4 py-3 font-medium">Subscribed</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {query.isLoading && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                </td>
              </tr>
            )}
            {subs.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">{s.email}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium ${s.status === 'SUBSCRIBED' ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {s.status.toLowerCase()}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">{s.source ?? '—'}</td>
                <td className="px-4 py-3 text-slate-500">{new Date(s.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end">
                    <button
                      onClick={() => remove.mutate(s.id)}
                      className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-1 text-xs text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {query.data && subs.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  No subscribers yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {query.data && query.data.meta.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
          <span>
            Page {query.data.meta.page} of {query.data.meta.totalPages}
          </span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-md border border-slate-300 px-3 py-1 disabled:opacity-50">
              Prev
            </button>
            <button disabled={page >= query.data.meta.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-md border border-slate-300 px-3 py-1 disabled:opacity-50">
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
