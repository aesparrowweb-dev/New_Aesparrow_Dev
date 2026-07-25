'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { adminApi } from '@/lib/admin/api';
import { PageHeader } from '@/components/admin/page-header';

interface AuditLog {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  ip: string | null;
  createdAt: string;
  user: { email: string } | null;
}
interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
}

export default function AdminAuditLogsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const query = useQuery({
    queryKey: ['admin-audit', page, search],
    queryFn: async () =>
      (await adminApi.get<Paginated<AuditLog>>(`/admin/audit-logs?page=${page}&pageSize=15&search=${encodeURIComponent(search)}`)).data,
  });

  const logs = query.data?.data ?? [];

  return (
    <div>
      <PageHeader title="Audit Log" breadcrumb={['Admin', 'Audit Log']} />

      <div className="mb-4 flex justify-end">
        <input
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          placeholder="Filter by action/entity…"
          className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">When</th>
              <th className="px-4 py-3 font-medium">Actor</th>
              <th className="px-4 py-3 font-medium">Action</th>
              <th className="px-4 py-3 font-medium">Entity</th>
              <th className="px-4 py-3 font-medium">IP</th>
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
            {logs.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-500">{new Date(l.createdAt).toLocaleString()}</td>
                <td className="px-4 py-3 text-slate-600">{l.user?.email ?? 'system'}</td>
                <td className="px-4 py-3">
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">{l.action}</span>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {l.entity}
                  {l.entityId && <span className="ml-1 text-xs text-slate-400">#{l.entityId.slice(0, 8)}</span>}
                </td>
                <td className="px-4 py-3 text-slate-400">{l.ip ?? '—'}</td>
              </tr>
            ))}
            {query.data && logs.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  No audit entries.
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
