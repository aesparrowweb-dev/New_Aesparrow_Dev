'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Trash2, Download } from 'lucide-react';
import { adminApi, apiErrorMessage } from '@/lib/admin/api';

/** Fetch every lead across pages and trigger a CSV download in the browser. */
async function exportLeadsCsv(): Promise<void> {
  const rows: Lead[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const res = await adminApi.get<Paginated<Lead>>(`/admin/leads?page=${page}&pageSize=100`);
    rows.push(...res.data.data);
    totalPages = res.data.meta.totalPages;
    page += 1;
  } while (page <= totalPages);

  const cols: (keyof Lead)[] = ['createdAt', 'name', 'email', 'countryCode', 'phone', 'company', 'subject', 'source', 'status', 'message'];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `aesparrow-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  countryCode: string | null;
  company: string | null;
  subject: string | null;
  source: string | null;
  message: string;
  status: string;
  createdAt: string;
}
interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
}

const STATUSES = ['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'];

export default function AdminLeadsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  async function onExport() {
    setError(null);
    setExporting(true);
    try {
      await exportLeadsCsv();
    } catch (e) {
      setError(apiErrorMessage(e));
    } finally {
      setExporting(false);
    }
  }

  const query = useQuery({
    queryKey: ['admin-leads', page],
    queryFn: async () => (await adminApi.get<Paginated<Lead>>(`/admin/leads?page=${page}&pageSize=10`)).data,
  });

  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      adminApi.patch(`/admin/leads/${id}/status`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-leads'] }),
    onError: (e) => setError(apiErrorMessage(e)),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.delete(`/admin/leads/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-leads'] }),
    onError: (e) => setError(apiErrorMessage(e)),
  });

  const leads = query.data?.data ?? [];

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Leads</h1>
          <p className="mt-1 text-slate-500">Inbound contact-form submissions and their pipeline status.</p>
        </div>
        <button
          onClick={onExport}
          disabled={exporting || (query.data?.meta.total ?? 0) === 0}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-admin-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-admin-primaryDark disabled:opacity-50"
        >
          {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Export CSV
        </button>
      </div>
      {error && <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}

      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Company</th>
              <th className="px-4 py-3 font-medium">Service</th>
              <th className="px-4 py-3 font-medium">Source</th>
              <th className="px-4 py-3 font-medium">Phone</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {query.isLoading && (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                </td>
              </tr>
            )}
            {leads.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">{l.name}</td>
                <td className="px-4 py-3 text-slate-600">{l.email}</td>
                <td className="px-4 py-3 text-slate-600">{l.company ?? '—'}</td>
                <td className="px-4 py-3 text-slate-600">{l.subject ?? '—'}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{l.source ?? 'contact_form'}</span>
                </td>
                <td className="px-4 py-3 text-slate-600">{l.phone ? `${l.countryCode ?? ''} ${l.phone}`.trim() : '—'}</td>
                <td className="px-4 py-3 text-slate-500">{new Date(l.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <select
                    value={l.status}
                    onChange={(e) => setStatus.mutate({ id: l.id, status: e.target.value })}
                    className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end">
                    <button
                      onClick={() => remove.mutate(l.id)}
                      className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-1 text-xs text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {query.data && leads.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-slate-400">
                  No leads yet.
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
            <button
              disabled={page >= query.data.meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-md border border-slate-300 px-3 py-1 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
