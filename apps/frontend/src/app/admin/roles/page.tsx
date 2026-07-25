'use client';

import { useQuery } from '@tanstack/react-query';
import { Loader2, ShieldCheck } from 'lucide-react';
import { adminApi } from '@/lib/admin/api';
import { PageHeader } from '@/components/admin/page-header';

interface Role {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: string[];
}

export default function AdminRolesPage() {
  const query = useQuery({
    queryKey: ['admin-roles-full'],
    queryFn: async () => (await adminApi.get<Role[]>('/admin/roles')).data,
  });

  const roles = query.data ?? [];

  return (
    <div>
      <PageHeader title="Roles & Permissions" breadcrumb={['Admin', 'Roles']} />
      <p className="mb-6 text-sm text-slate-500">
        Role definitions are seeded and assigned to users on the Users screen. Each role grants the
        permissions below (<span className="font-mono">action:subject</span>; <span className="font-mono">manage</span> and{' '}
        <span className="font-mono">all</span> are wildcards).
      </p>

      {query.isLoading ? (
        <div className="flex justify-center py-12 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {roles.map((r) => (
            <div key={r.id} className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-admin-primary" />
                <h2 className="font-semibold text-slate-800">{r.name}</h2>
                {r.isSystem && (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">system</span>
                )}
              </div>
              {r.description && <p className="mt-1 text-sm text-slate-500">{r.description}</p>}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {r.permissions.map((p) => (
                  <span key={p} className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
