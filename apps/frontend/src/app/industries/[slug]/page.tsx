import type { Metadata } from 'next';
import { telUrl } from '@/lib/lead';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, AlertTriangle, ShieldCheck, Check, ArrowUpRight, Phone } from 'lucide-react';
import { getIndustryPage } from '@/lib/industries';
import { getIndustryContent } from '@/lib/industries-content';
import { ServiceLeadForm } from '@/components/service-lead-form';
import { env } from '@/lib/env';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Reveal } from '@/components/reveal';

export const revalidate = 120;

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = await getIndustryPage(params.slug);
  if (!page) return { title: 'Industry not found' };
  const url = `${env.siteUrl}/industries/${page.slug}`;
  const description = `Cybersecurity and compliance for ${page.title}: addressing ${page.challenges
    .slice(0, 3)
    .join(', ')}.`;
  return {
    title: `${page.title} — Cybersecurity & Compliance`,
    description,
    alternates: { canonical: url },
    openGraph: { title: page.title, description, url },
  };
}

export default async function IndustryDetailPage({ params }: PageProps) {
  const page = await getIndustryPage(params.slug);
  if (!page) notFound();
  const content = getIndustryContent(params.slug);

  const url = `${env.siteUrl}/industries/${page.slug}`;
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: env.siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Industries', item: `${env.siteUrl}/industries` },
      { '@type': 'ListItem', position: 3, name: page.title, item: url },
    ],
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-brand-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <SiteHeader />

      <section className="mx-auto max-w-4xl px-6 pb-10 pt-6">
        <Link
          href="/industries"
          className="inline-flex items-center gap-1 text-sm text-brand-300 hover:text-brand-200"
        >
          <ArrowLeft className="h-4 w-4" /> All industries
        </Link>
        <h1 className="mt-6 text-balance text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          {page.title}
        </h1>
        {page.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={page.imageUrl}
            alt={page.title}
            className="mt-8 h-64 w-full rounded-2xl border border-white/10 object-cover"
          />
        )}
      </section>

      <section className="mx-auto grid max-w-4xl gap-6 px-6 pb-24 md:grid-cols-2">
        <Reveal direction="right">
          <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center gap-2 text-amber-300">
              <AlertTriangle className="h-5 w-5" />
              <h2 className="text-xl font-semibold">The challenges you face</h2>
            </div>
            <ul className="mt-4 space-y-3">
              {page.challenges.map((c, i) => (
                <li key={i} className="text-slate-300">
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal direction="left" delay={0.1}>
          <div className="h-full rounded-2xl border border-brand-400/20 bg-brand-500/10 p-6">
            <div className="flex items-center gap-2 text-brand-200">
              <ShieldCheck className="h-5 w-5" />
              <h2 className="text-xl font-semibold">How we help</h2>
            </div>
            <ul className="mt-4 space-y-3">
              {page.solutions.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-slate-200">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-brand-400" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* Compliance + recommended services */}
      {content && (
        <section className="mx-auto max-w-4xl px-6 pb-4">
          <div className="grid gap-6 sm:grid-cols-2">
            <Reveal direction="right">
              <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6">
                <h2 className="text-lg font-semibold text-white">Frameworks that commonly apply</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {content.compliance.map((c) => (
                    <span key={c} className="rounded-full bg-brand-500/10 px-3 py-1 text-sm text-brand-200">{c}</span>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal direction="left" delay={0.1}>
              <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6">
                <h2 className="text-lg font-semibold text-white">Recommended services</h2>
                <div className="mt-3 flex flex-col gap-2">
                  {content.services.map((sv) => (
                    <Link key={sv.href} href={sv.href} className="inline-flex items-center justify-between rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:border-brand-400/40 hover:text-white">
                      {sv.label} <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Lead CTA */}
      <section className="mx-auto max-w-4xl px-6 py-12">
        <div className="grid gap-8 rounded-2xl border border-brand-400/20 bg-brand-500/5 p-8 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-2xl font-bold text-white">Secure your {page.title.toLowerCase()} operations</h2>
            <p className="mt-3 leading-relaxed text-slate-300">
              Book a free consultation with a senior practitioner who understands your sector&rsquo;s threats and regulations.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={telUrl} className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 font-semibold text-white transition hover:bg-brand-400"><Phone className="h-4 w-4" /> Call an expert</a>
              <Link href="/free-assessment" className="rounded-full border border-white/25 px-6 py-3 font-semibold text-slate-100 transition hover:bg-white/10">Free assessment</Link>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-6">
            <ServiceLeadForm service={`${page.title} security`} />
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
