'use client';

import { useQuery } from '@tanstack/react-query';
import { Activity, Eye, Users, Search, ArrowRight, Inbox, Bell } from 'lucide-react';
import { adminApi } from '@/lib/admin/api';
import { useAuth } from '@/components/admin/providers';
import { PageHeader } from '@/components/admin/page-header';

interface Summary {
  activeUsers: number;
  totals: { views: number; uniqueVisitors: number };
  topPaths: { key: string; count: number }[];
  devices: { key: string; count: number }[];
}
interface SeoHealth {
  blogs: { total: number; missingMeta: number };
  services: { total: number; missingMeta: number };
  industryPages: { total: number };
}

function StatCard({
  icon: Icon,
  label,
  value,
  tint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
  tint: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">{value}</p>
        </div>
        <span className={`flex h-12 w-12 items-center justify-center rounded-full ${tint}`}>
          <Icon className="h-5 w-5 text-white" />
        </span>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const name = user?.email?.split('@')[0] ?? 'there';

  const summary = useQuery({
    queryKey: ['analytics-summary'],
    queryFn: async () => (await adminApi.get<Summary>('/admin/analytics/summary?days=7')).data,
  });
  const seo = useQuery({
    queryKey: ['seo-health'],
    queryFn: async () => (await adminApi.get<SeoHealth>('/admin/analytics/seo-health')).data,
  });

  const leadsTotal = useQuery({
    queryKey: ['leads-total'],
    queryFn: async () =>
      (await adminApi.get<{ meta: { total: number } }>('/admin/leads?page=1&pageSize=1')).data.meta.total,
  });
  const leadsNew = useQuery({
    queryKey: ['leads-new'],
    queryFn: async () =>
      (await adminApi.get<{ meta: { total: number } }>('/admin/leads?page=1&pageSize=1&status=NEW')).data.meta.total,
  });

  const missing = seo.data ? seo.data.blogs.missingMeta + seo.data.services.missingMeta : '—';

  return (
    <div>
      <PageHeader title="Dashboard" breadcrumb={['Dashboards', 'Dashboard']} />

      {/* Welcome banner */}
      <div className="mb-6 overflow-hidden rounded-lg border border-slate-200 bg-gradient-to-r from-brand-50 to-white shadow-sm">
        <div className="flex items-center justify-between p-6">
          <div>
            <p className="text-lg font-semibold text-admin-primary">Welcome back, {name}!</p>
            <p className="mt-1 text-sm text-slate-500">Here’s what’s happening across the site this week.</p>
          </div>
          <span className="hidden rounded-full bg-admin-primary/10 px-3 py-1 text-xs font-medium text-admin-primary sm:block">
            Live · last 7 days
          </span>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Activity} label="Active users now" value={summary.data?.activeUsers ?? '—'} tint="bg-admin-primary" />
        <StatCard icon={Eye} label="Page views (7d)" value={summary.data?.totals.views ?? '—'} tint="bg-admin-success" />
        <StatCard icon={Users} label="Unique visitors (7d)" value={summary.data?.totals.uniqueVisitors ?? '—'} tint="bg-admin-info" />
        <StatCard icon={Search} label="Content missing SEO meta" value={missing} tint="bg-admin-warning" />
        <StatCard icon={Inbox} label="Total leads" value={leadsTotal.data ?? '—'} tint="bg-admin-primary" />
        <StatCard icon={Bell} label="New leads" value={leadsNew.data ?? '—'} tint="bg-admin-danger" />
      </div>

      {/* Detail cards */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-700">Top pages</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {(summary.data?.topPaths ?? []).slice(0, 8).map((p) => (
              <li key={p.key} className="flex items-center justify-between">
                <span className="flex items-center gap-2 truncate text-slate-600">
                  <ArrowRight className="h-3.5 w-3.5 text-admin-primary" />
                  {p.key}
                </span>
                <span className="font-semibold text-slate-800">{p.count}</span>
              </li>
            ))}
            {summary.isLoading && <li className="text-slate-400">Loading…</li>}
            {summary.data && summary.data.topPaths.length === 0 && (
              <li className="text-slate-400">No traffic recorded yet.</li>
            )}
          </ul>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-700">SEO health</h2>
          {seo.data ? (
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li className="flex justify-between">
                <span>Blogs missing meta</span>
                <span className="font-semibold text-slate-800">
                  {seo.data.blogs.missingMeta}/{seo.data.blogs.total}
                </span>
              </li>
              <li className="flex justify-between">
                <span>Services missing meta</span>
                <span className="font-semibold text-slate-800">
                  {seo.data.services.missingMeta}/{seo.data.services.total}
                </span>
              </li>
              <li className="flex justify-between">
                <span>Industry pages published</span>
                <span className="font-semibold text-slate-800">{seo.data.industryPages.total}</span>
              </li>
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate-400">Loading…</p>
          )}
        </div>
      </div>
    </div>
  );
}
