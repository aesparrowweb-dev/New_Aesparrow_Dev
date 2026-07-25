import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Reveal } from '@/components/reveal';
import { listCaseStudies } from '@/lib/case-studies';
import { env } from '@/lib/env';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Case Studies',
  description:
    'Real-world cybersecurity and compliance outcomes from Aesparrow Consulting engagements — problem, approach, and measurable result.',
  alternates: { canonical: `${env.siteUrl}/case-studies` },
  openGraph: { title: 'Case Studies · Aesparrow Consulting', url: `${env.siteUrl}/case-studies` },
};

export default async function CaseStudiesPage() {
  const studies = await listCaseStudies();

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-brand-950">
      <SiteHeader />
      <section className="mx-auto max-w-6xl px-6 pb-8 pt-10">
        <Reveal direction="up">
          <p className="text-sm font-medium uppercase tracking-wider text-brand-300">Case Studies</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Proof, not promises.</h1>
          <p className="mt-4 max-w-2xl text-slate-300">
            A look at the work behind the results — the problem a client faced, how we approached it,
            and the measurable difference it made to their risk and their business.
          </p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        {studies.length === 0 ? (
          <p className="text-slate-400">Case studies will be published here soon.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {studies.map((cs, i) => (
              <Reveal key={cs.id} direction="up" delay={(i % 2) * 0.1}>
              <Link
                href={`/case-studies/${cs.slug}`}
                className="group block h-full rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-brand-400/40 hover:shadow-xl"
              >
                <div className="flex items-center gap-2 text-xs text-brand-200">
                  {cs.industry && <span className="rounded-full bg-brand-500/15 px-2 py-0.5">{cs.industry}</span>}
                  {cs.client && <span className="text-slate-400">{cs.client}</span>}
                </div>
                <div className="mt-3 flex items-start justify-between">
                  <h2 className="text-xl font-semibold group-hover:text-white">{cs.title}</h2>
                  <ArrowUpRight className="h-5 w-5 text-slate-500 transition group-hover:text-brand-300" />
                </div>
                <p className="mt-2 line-clamp-3 text-slate-400">{cs.summary}</p>
              </Link>
              </Reveal>
            ))}
          </div>
        )}
      </section>
      <SiteFooter />
    </main>
  );
}
