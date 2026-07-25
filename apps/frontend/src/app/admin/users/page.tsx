'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Trash2, Plus, UserPlus, ShieldOff, ShieldCheck } from 'lucide-react';
import { adminApi, apiErrorMessage } from '@/lib/admin/api';
import { PageHeader } from '@/components/admin/page-header';

interface Role {
  id: string;
  name: string;
}
interface AdminUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  isActive: boolean;
  roles: string[];
}
interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
}

function CreateUserPanel({ roles, onDone }: { roles: Role[]; onDone: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [roleIds, setRoleIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const create = useMutation({
    mutationFn: () => adminApi.post('/admin/users', { email, password, firstName, roleIds }),
    onSuccess: () => {
      setEmail('');
      setPassword('');
      setFirstName('');
      setRoleIds([]);
      setError(null);
      onDone();
    },
    onError: (e) => setError(apiErrorMessage(e)),
  });

  function toggleRole(id: string) {
    setRoleIds((prev) => (prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]));
  }

  return (
    <div className="mb-6 rounded-lg border border-slate-200 bg-white p-5">
      <h2 className="flex items-center gap-2 font-semibold text-slate-700">
        <UserPlus className="h-4 w-4 text-admin-primary" /> New user
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Name" className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none" />
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none" />
        <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 10)" type="password" className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none" />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {roles.map((r) => (
          <button
            key={r.id}
            onClick={() => toggleRole(r.id)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              roleIds.includes(r.id) ? 'bg-admin-primary text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {r.name}
          </button>
        ))}
      </div>
      {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
      <button
        onClick={() => create.mutate()}
        disabled={create.isPending || !email || !password || roleIds.length === 0}
        className="mt-4 inline-flex items-center gap-2 rounded-md bg-admin-primary px-4 py-2 text-sm font-medium text-white hover:bg-admin-primaryDark disabled:opacity-50"
      >
        {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
        Create user
      </button>
    </div>
  );
}

export default function AdminUsersPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const rolesQuery = useQuery({
    queryKey: ['admin-roles'],
    queryFn: async () => (await adminApi.get<Role[]>('/admin/roles')).data,
  });
  const usersQuery = useQuery({
    queryKey: ['admin-users', page],
    queryFn: async () => (await adminApi.get<Paginated<AdminUser>>(`/admin/users?page=${page}&pageSize=10`)).data,
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => adminApi.patch(`/admin/users/${id}`, { isActive }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
    onError: (e) => setError(apiErrorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: (id: string) => adminApi.delete(`/admin/users/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
    onError: (e) => setError(apiErrorMessage(e)),
  });

  const users = usersQuery.data?.data ?? [];
  const refetchUsers = () => qc.invalidateQueries({ queryKey: ['admin-users'] });

  return (
    <div>
      <PageHeader title="Users" breadcrumb={['Admin', 'Users']} />

      <CreateUserPanel roles={rolesQuery.data ?? []} onDone={refetchUsers} />

      {error && <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Roles</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {usersQuery.isLoading && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                </td>
              </tr>
            )}
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{u.firstName ?? '—'}</div>
                  <div className="text-xs text-slate-500">{u.email}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {u.roles.map((r) => (
                      <span key={r} className="rounded-full bg-admin-primary/10 px-2 py-0.5 text-xs text-admin-primary">
                        {r}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium ${u.isActive ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {u.isActive ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => toggleActive.mutate({ id: u.id, isActive: !u.isActive })}
                      className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600 hover:bg-slate-200"
                    >
                      {u.isActive ? <ShieldOff className="h-3 w-3" /> : <ShieldCheck className="h-3 w-3" />}
                      {u.isActive ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      onClick={() => remove.mutate(u.id)}
                      className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-1 text-xs text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {usersQuery.data && users.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                  No users.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {usersQuery.data && usersQuery.data.meta.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
          <span>
            Page {usersQuery.data.meta.page} of {usersQuery.data.meta.totalPages}
          </span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-md border border-slate-300 px-3 py-1 disabled:opacity-50">
              Prev
            </button>
            <button disabled={page >= usersQuery.data.meta.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-md border border-slate-300 px-3 py-1 disabled:opacity-50">
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
