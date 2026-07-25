import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSubService, toSections, type ContentSection } from '@/lib/services';
import { env } from '@/lib/env';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { PageBanner } from '@/components/page-banner';
import { Reveal } from '@/components/reveal';

export const revalidate = 120;

interface PageProps {
  params: { slug: string; subSlug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const sub = await getSubService(params.slug, params.subSlug);
  if (!sub) return { title: 'Service not found' };
  const url = `${env.siteUrl}/services/${params.slug}/${sub.slug}`;
  const title = sub.metaTitle ?? sub.title;
  const description = sub.metaDescription ?? sub.desc1?.slice(0, 160) ?? undefined;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
  };
}

/** Numbered content section, matching the legacy design:
 *  - many short items  → grid of white cards with dark number badges
 *  - few detailed items → full-width white cards with big blue 01/02 numbers */
function SectionCards({ section }: { section: ContentSection }) {
  const grid = section.items.length >= 5;

  return (
    <div className="mt-14">
      <Reveal direction="up">
        <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {section.title}
        </h2>
        {section.description && (
          <p className="mx-auto mt-4 max-w-3xl text-center text-slate-300">{section.description}</p>
        )}
      </Reveal>

      {grid ? (
        <div className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {section.items.map((item, i) => (
            <Reveal key={i} direction="up" delay={(i % 3) * 0.12}>
              <div className="relative h-full rounded-xl bg-white p-6 pt-8 shadow-lg">
                <span className="absolute -top-4 left-5 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-slate-900 text-sm font-bold text-white">
                  {i + 1}
                </span>
                {typeof item === 'string' ? (
                  <p className="text-slate-700">{item}</p>
                ) : (
                  <>
                    <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                    {item.description && <p className="mt-2 text-slate-600">{item.description}</p>}
                  </>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="mt-10 space-y-5">
          {section.items.map((item, i) => (
            <Reveal key={i} direction="up" delay={i * 0.08}>
              <div className="flex items-start gap-6 rounded-xl bg-white p-6 shadow-lg sm:p-7">
                <span className="shrink-0 text-3xl font-bold text-blue-600">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  {typeof item === 'string' ? (
                    <p className="pt-1.5 text-slate-700">{item}</p>
                  ) : (
                    <>
                      <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                      {item.description && <p className="mt-1.5 text-slate-600">{item.description}</p>}
                    </>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}

export default async function SubServicePage({ params }: PageProps) {
  const sub = await getSubService(params.slug, params.subSlug);
  if (!sub) notFound();

  const url = `${env.siteUrl}/services/${params.slug}/${sub.slug}`;
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: env.siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Services', item: `${env.siteUrl}/services` },
      {
        '@type': 'ListItem',
        position: 3,
        name: sub.service.title,
        item: `${env.siteUrl}/services/${params.slug}`,
      },
      { '@type': 'ListItem', position: 4, name: sub.title, item: url },
    ],
  };

  const sections = [
    ...toSections(sub.includes, "What's Included"),
    ...toSections(sub.benefits, 'Key Benefits'),
  ];

  return (
    <main className="min-h-screen bg-[#0a1a33]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <SiteHeader />

      {/* Hero banner with breadcrumb trail — legacy layout */}
      <PageBanner
        title={sub.title}
        imageUrl={sub.subImgUrl ?? sub.service.mainBannerUrl ?? '/images/services/services-banner.jpg'}
        centered
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: sub.service.title, href: `/services/${params.slug}` },
          { label: sub.title },
        ]}
      />

      <article className="mx-auto max-w-6xl px-6 pb-24 pt-14">
        {/* Intro */}
        <Reveal direction="up">
          {sub.subTitle && (
            <p className="text-sm font-medium uppercase tracking-wider text-brand-300">{sub.subTitle}</p>
          )}
          {sub.desc1 && <p className="text-lg leading-relaxed text-slate-200">{sub.desc1}</p>}
          {sub.desc2 && <p className="mt-4 leading-relaxed text-slate-300">{sub.desc2}</p>}
        </Reveal>

        {/* Numbered content sections (What We Test For, Includes, Tools, Benefits, …) */}
        {sections.map((sec, i) => (
          <SectionCards key={i} section={sec} />
        ))}

        <Reveal direction="zoom">
          <div className="mt-16 rounded-2xl border border-brand-400/20 bg-brand-500/10 p-8 text-center">
            <h2 className="text-2xl font-semibold text-white">Interested in {sub.title}?</h2>
            <p className="mt-2 text-slate-300">Talk to our specialists about your requirements.</p>
            <Link
              href="/contact"
              className="mt-5 inline-block rounded-full bg-brand-500 px-7 py-3 font-semibold text-white transition hover:bg-brand-400"
            >
              Request a consultation
            </Link>
          </div>
        </Reveal>
      </article>

      <SiteFooter />
    </main>
  );
}
