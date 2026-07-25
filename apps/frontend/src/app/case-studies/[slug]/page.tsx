import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { getCaseStudy } from '@/lib/case-studies';
import { env } from '@/lib/env';

export const revalidate = 120;

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const cs = await getCaseStudy(params.slug);
  if (!cs) return { title: 'Case study not found' };
  const url = `${env.siteUrl}/case-studies/${cs.slug}`;
  const title = cs.metaTitle ?? cs.title;
  const description = cs.metaDescription ?? cs.summary.slice(0, 160);
  return {
    title,
    description,
    keywords: cs.metaKeywords ?? undefined,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: cs.imageUrl ? [{ url: cs.imageUrl }] : undefined },
  };
}

export default async function CaseStudyDetail({ params }: PageProps) {
  const cs = await getCaseStudy(params.slug);
  if (!cs) notFound();

  const url = `${env.siteUrl}/case-studies/${cs.slug}`;
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: env.siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Case Studies', item: `${env.siteUrl}/case-studies` },
      { '@type': 'ListItem', position: 3, name: cs.title, item: url },
    ],
  };

  const blocks: { heading: string; body: string | null }[] = [
    { heading: 'The challenge', body: cs.challenge },
    { heading: 'Our solution', body: cs.solution },
    { heading: 'The result', body: cs.result },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-brand-950">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <SiteHeader />
      <article className="mx-auto max-w-3xl px-6 pb-24 pt-6">
        <Link href="/case-studies" className="inline-flex items-center gap-1 text-sm text-brand-300 hover:text-brand-200">
          <ArrowLeft className="h-4 w-4" /> All case studies
        </Link>
        <div className="mt-6 flex items-center gap-2 text-xs text-brand-200">
          {cs.industry && <span className="rounded-full bg-brand-500/15 px-2 py-0.5">{cs.industry}</span>}
          {cs.client && <span className="text-slate-400">{cs.client}</span>}
        </div>
        <h1 className="mt-3 text-balance text-4xl font-bold leading-tight tracking-tight">{cs.title}</h1>
        <p className="mt-5 text-lg text-slate-300">{cs.summary}</p>

        {blocks.map(
          (b) =>
            b.body && (
              <section key={b.heading} className="mt-8">
                <h2 className="text-xl font-semibold">{b.heading}</h2>
                <p className="mt-2 whitespace-pre-line text-slate-300">{b.body}</p>
              </section>
            ),
        )}

        <div className="mt-12 rounded-2xl border border-brand-400/20 bg-brand-500/10 p-6 text-center">
          <h2 className="text-xl font-semibold">Want results like these?</h2>
          <Link href="/contact" className="mt-4 inline-block rounded-lg bg-brand-500 px-6 py-3 font-medium text-white transition hover:bg-brand-400">
            Talk to our team
          </Link>
        </div>
      </article>
      <SiteFooter />
    </main>
  );
}
