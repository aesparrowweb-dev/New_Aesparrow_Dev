import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Check, MapPin, Briefcase } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { ApplyForm } from '@/components/apply-form';
import { getJob, listJobs } from '@/lib/careers';
import { HiringTimeline } from '@/components/careers/hiring-timeline';
import { env } from '@/lib/env';

export const revalidate = 120;

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const job = await getJob(params.slug);
  if (!job) return { title: 'Position not found' };
  const url = `${env.siteUrl}/career/${job.slug}`;
  const title = job.metaTitle ?? `${job.title} — Careers`;
  const description = job.metaDescription ?? job.description.slice(0, 160);
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url } };
}

export default async function JobDetail({ params }: PageProps) {
  const job = await getJob(params.slug);
  if (!job) notFound();
  const related = (await listJobs().catch(() => [])).filter((j) => j.slug !== job.slug).slice(0, 3);

  const url = `${env.siteUrl}/career/${job.slug}`;
  const jobJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description,
    employmentType: job.employmentType ?? undefined,
    hiringOrganization: { '@type': 'Organization', name: 'Aesparrow Consulting Pvt. Ltd.', sameAs: env.siteUrl },
    datePosted: new Date().toISOString().slice(0, 10),
    directApply: true,
    ...(job.location ? { jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: job.location } } } : {}),
    url,
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-brand-950">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jobJsonLd) }} />
      <SiteHeader />
      <article className="mx-auto max-w-3xl px-6 pb-24 pt-6">
        <Link href="/career" className="inline-flex items-center gap-1 text-sm text-brand-300 hover:text-brand-200">
          <ArrowLeft className="h-4 w-4" /> All positions
        </Link>
        <h1 className="mt-6 text-balance text-4xl font-bold leading-tight tracking-tight">{job.title}</h1>
        <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-400">
          {job.department && (
            <span className="inline-flex items-center gap-1">
              <Briefcase className="h-4 w-4" />
              {job.department}
            </span>
          )}
          {job.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {job.location}
            </span>
          )}
          {job.employmentType && <span>{job.employmentType}</span>}
        </div>

        <div className="prose prose-invert mt-8 max-w-none">
          {job.description.split('\n').map((p, i) => (
            <p key={i} className="text-slate-300">
              {p}
            </p>
          ))}
        </div>

        {Array.isArray(job.requirements) && job.requirements.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold">Requirements</h2>
            <ul className="mt-4 space-y-2">
              {job.requirements.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-slate-300">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-brand-400" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
          <h2 className="text-xl font-semibold">Apply for this role</h2>
          <p className="mt-1 text-sm text-slate-400">Attach your CV and we’ll be in touch.</p>
          <div className="mt-5">
            <ApplyForm slug={job.slug} />
          </div>
        </div>
        {/* Hiring process */}
        <section className="mt-14">
          <h2 className="text-xl font-semibold text-white">Our hiring process</h2>
          <HiringTimeline />
        </section>

        {/* Related openings */}
        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl font-semibold text-white">Other open roles</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {related.map((r) => (
                <Link key={r.id} href={`/career/${r.slug}`} className="group rounded-xl border border-white/10 bg-white/5 p-4 transition hover:border-brand-400/40">
                  <h3 className="text-sm font-semibold text-white group-hover:text-brand-200">{r.title}</h3>
                  <p className="mt-1 text-xs text-slate-400">{r.department ?? ''}{r.location ? ` · ${r.location}` : ''}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
      <SiteFooter />
    </main>
  );
}
