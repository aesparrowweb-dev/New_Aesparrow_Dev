'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Trash2, Send, Archive, Plus, Pencil } from 'lucide-react';
import { adminApi, apiErrorMessage } from '@/lib/admin/api';
import { StatusBadge } from './status-badge';
import { EntityForm, type FieldDef } from './entity-form';

export interface Column<T> {
  key: keyof T & string;
  label: string;
  render?: (row: T) => React.ReactNode;
}

interface Row {
  id: string;
  status?: string;
  [key: string]: unknown;
}

interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
}

interface ContentTableProps<T extends Row> {
  title: string;
  description?: string;
  /** GET list endpoint base, e.g. "/admin/services" */
  listPath: string;
  /** Item-ops base for publish/archive/delete, defaults to listPath, e.g. "/admin/industries/pages" */
  itemPath?: string;
  queryKey: string;
  columns: Column<T>[];
  hasStatus?: boolean;
  searchable?: boolean;
  /** Singular noun for the "Add <entity>" button + form title, e.g. "Blog". */
  entityName?: string;
  /** Field definitions enabling create/edit. If omitted, the table is read/status-only. */
  formFields?: FieldDef[];
}

/**
 * Reusable admin management table — searchable, paginated, with publish/archive/
 * delete actions wired to the uniform module API. Every content screen is a thin
 * configuration of this component (DRY across ~10 modules).
 */
export function ContentTable<T extends Row>({
  title,
  description,
  listPath,
  itemPath,
  queryKey,
  columns,
  hasStatus = true,
  searchable = true,
  entityName,
  formFields,
}: ContentTableProps<T>) {
  const qc = useQueryClient();
  const ops = itemPath ?? listPath;
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  // Form state: null = closed, {} = creating, {id,...} = editing.
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const editable = Boolean(formFields && formFields.length);

  async function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  async function openEdit(row: T) {
    setLoadingEdit(true);
    setError(null);
    // Use the list row as the base so editing always works, even for modules
    // whose admin controller has no GET /:id (e.g. offerings/vapt-services).
    let full: Record<string, unknown> = { ...row };
    try {
      const fetched = (await adminApi.get<Record<string, unknown>>(`${ops}/${row.id}`)).data;
      if (fetched && typeof fetched === 'object') full = { ...full, ...fetched };
    } catch {
      // No GET /:id — fall back to the row we already have.
    }
    setEditing(full);
    setFormOpen(true);
    setLoadingEdit(false);
  }

  async function saveForm(values: Record<string, unknown>) {
    if (editing?.id) {
      await adminApi.patch(`${ops}/${editing.id}`, values);
    } else {
      await adminApi.post(listPath, values);
    }
    await qc.invalidateQueries({ queryKey: [queryKey] });
  }

  const query = useQuery({
    queryKey: [queryKey, page, search],
    queryFn: async () =>
      (
        await adminApi.get<Paginated<T>>(
          `${listPath}?page=${page}&pageSize=10&search=${encodeURIComponent(search)}`,
        )
      ).data,
  });

  const act = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: 'publish' | 'archive' | 'delete' }) => {
      if (action === 'delete') return adminApi.delete(`${ops}/${id}`);
      return adminApi.post(`${ops}/${id}/${action}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [queryKey] }),
    onError: (e) => setError(apiErrorMessage(e)),
  });

  const rows = query.data?.data ?? [];
  const colSpan = columns.length + (hasStatus ? 2 : 1);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          {description && <p className="mt-1 text-slate-500">{description}</p>}
        </div>
        <div className="flex items-center gap-3">
          {searchable && (
            <input
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              placeholder="Search…"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
          )}
          {editable && (
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-2 rounded-lg bg-admin-primary px-4 py-2 text-sm font-medium text-white hover:bg-admin-primaryDark"
            >
              <Plus className="h-4 w-4" /> Add {entityName ?? 'new'}
            </button>
          )}
        </div>
      </div>

      {error && <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}

      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className="px-4 py-3 font-medium">
                  {c.label}
                </th>
              ))}
              {hasStatus && <th className="px-4 py-3 font-medium">Status</th>}
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {query.isLoading && (
              <tr>
                <td colSpan={colSpan} className="px-4 py-8 text-center text-slate-400">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50">
                {columns.map((c) => (
                  <td key={c.key} className="px-4 py-3 text-slate-700">
                    {c.render ? c.render(row) : String(row[c.key] ?? '')}
                  </td>
                ))}
                {hasStatus && (
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status ?? 'DRAFT'} />
                  </td>
                )}
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    {editable && (
                      <button
                        onClick={() => openEdit(row)}
                        disabled={loadingEdit}
                        className="inline-flex items-center gap-1 rounded-md bg-brand-50 px-2 py-1 text-xs text-brand-700 hover:bg-brand-100 disabled:opacity-50"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                    )}
                    {hasStatus && row.status !== 'PUBLISHED' && (
                      <button
                        onClick={() => act.mutate({ id: row.id, action: 'publish' })}
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-xs text-emerald-700 hover:bg-emerald-100"
                      >
                        <Send className="h-3 w-3" /> Publish
                      </button>
                    )}
                    {hasStatus && row.status === 'PUBLISHED' && (
                      <button
                        onClick={() => act.mutate({ id: row.id, action: 'archive' })}
                        className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600 hover:bg-slate-200"
                      >
                        <Archive className="h-3 w-3" /> Archive
                      </button>
                    )}
                    <button
                      onClick={() => act.mutate({ id: row.id, action: 'delete' })}
                      className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-1 text-xs text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {query.data && rows.length === 0 && (
              <tr>
                <td colSpan={colSpan} className="px-4 py-8 text-center text-slate-400">
                  Nothing here yet.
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

      {editable && formOpen && (
        <EntityForm
          title={editing?.id ? `Edit ${entityName ?? 'item'}` : `Add ${entityName ?? 'item'}`}
          fields={formFields!}
          initial={editing ?? undefined}
          submitLabel={editing?.id ? 'Save changes' : 'Create'}
          onSubmit={saveForm}
          onClose={() => setFormOpen(false)}
        />
      )}
    </div>
  );
}
