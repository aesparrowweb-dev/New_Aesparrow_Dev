'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { MapPin, Briefcase, Search, ArrowRight } from 'lucide-react';
import type { Job } from '@/lib/careers';

/** Derive a friendly work mode from the location text. */
function workMode(location: string | null): string {
  const l = (location ?? '').toLowerCase();
  if (l.includes('remote')) return 'Remote';
  if (l.includes('hybrid')) return 'Hybrid';
  return location ? 'On-site' : '';
}

export function JobList({ jobs }: { jobs: Job[] }) {
  const [q, setQ] = useState('');
  const [dept, setDept] = useState('');
  const [sort, setSort] = useState<'title' | 'department'>('title');

  const departments = useMemo(
    () => Array.from(new Set(jobs.map((j) => j.department).filter((d): d is string => Boolean(d)))).sort(),
    [jobs],
  );

  const filtered = useMemo(() => {
    const text = q.trim().toLowerCase();
    return jobs
      .filter((j) => (dept ? j.department === dept : true))
      .filter((j) =>
        text
          ? [j.title, j.department, j.location, j.employmentType, j.description].some((f) => (f ?? '').toLowerCase().includes(text))
          : true,
      )
      .sort((a, b) => (a[sort] ?? '').localeCompare(b[sort] ?? ''));
  }, [jobs, q, dept, sort]);

  if (jobs.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
        <p className="text-slate-300">No open positions right now — but we’re always meeting good people.</p>
        <Link href="/contact" className="mt-4 inline-block rounded-full bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-400">
          Send us your resume
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search roles, skills, location…"
            className="w-full rounded-full border border-white/10 bg-white/5 py-2.5 pl-9 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-brand-400 focus:outline-none"
          />
        </div>
        <select value={dept} onChange={(e) => setDept(e.target.value)} className="rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:outline-none [&>option]:bg-slate-900">
          <option value="">All departments</option>
          {departments.map((d) => (<option key={d} value={d}>{d}</option>))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as 'title' | 'department')} className="rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:outline-none [&>option]:bg-slate-900">
          <option value="title">Sort: Title</option>
          <option value="department">Sort: Department</option>
        </select>
      </div>

      <p className="mt-4 text-sm text-slate-400">{filtered.length} open position{filtered.length === 1 ? '' : 's'}</p>

      <div className="mt-4 space-y-4">
        {filtered.map((job) => {
          const mode = workMode(job.location);
          return (
            <div key={job.id} className="group rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-0.5 hover:border-brand-400/40 hover:shadow-xl">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="text-xl font-semibold text-white">{job.title}</h3>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    {job.department && <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-slate-300"><Briefcase className="h-3.5 w-3.5" /> {job.department}</span>}
                    {job.location && <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-slate-300"><MapPin className="h-3.5 w-3.5" /> {job.location}</span>}
                    {job.employmentType && <span className="rounded-full bg-white/5 px-2.5 py-1 text-slate-300">{job.employmentType}</span>}
                    {mode && <span className="rounded-full bg-brand-500/15 px-2.5 py-1 text-brand-200">{mode}</span>}
                  </div>
                  <p className="mt-3 line-clamp-2 max-w-2xl text-sm text-slate-400">{job.description}</p>
                  {job.requirements.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {job.requirements.slice(0, 4).map((r, i) => (
                        <span key={i} className="rounded-full border border-white/10 px-2.5 py-0.5 text-[11px] text-slate-400">{r}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex shrink-0 flex-col gap-2">
                  <Link href={`/career/${job.slug}`} className="rounded-full border border-white/15 px-4 py-2 text-center text-sm text-slate-200 transition hover:bg-white/5">View details</Link>
                  <Link href={`/career/${job.slug}#apply`} className="inline-flex items-center justify-center gap-1 rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-400">Apply now <ArrowRight className="h-4 w-4" /></Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
