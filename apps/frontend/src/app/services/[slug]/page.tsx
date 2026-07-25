import type { Metadata } from 'next';
import { telUrl } from '@/lib/lead';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Check, Phone } from 'lucide-react';
import { getService, listServices } from '@/lib/services';
import { listBlogs } from '@/lib/blog';
import { env } from '@/lib/env';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { PageBanner } from '@/components/page-banner';
import { Reveal } from '@/components/reveal';
import { ServiceLeadForm } from '@/components/service-lead-form';

export const revalidate = 120;

/** A distinct in-body feature image per landing page (falls back to the hero). */
// Per-service hero banners from the curated "New Images" set (optimized WebP).
const HERO_IMAGES: Record<string, string> = {
  'vapt-services': '/images/new/vapt-hero.webp',
  'governance-risk-and-compliance': '/images/new/compliance-trust.webp',
  'cybersecurity-consulting-services': '/images/new/ai-security.webp',
};

const SECONDARY_IMAGES: Record<string, string> = {
  'web-application-vapt': '/images/vapt/source.jpg',
  'api-security-testing': '/images/vapt/api.jpg',
  'red-team-assessment': '/images/home/bm2.jpg',
  'mobile-application-vapt': '/images/vapt/iot.jpg',
  'network-vapt': '/images/vapt/wireless.jpg',
  'ai-security-testing': '/images/home/aes.jpg',
  'vciso-services': '/images/about/choose-us.jpg',
  'cloud-security-assessment': '/images/vapt/cloud.webp',
  'soc-2-compliance': '/images/home/hands.jpg',
};

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const service = await getService(params.slug);
  if (!service) return { title: 'Service not found' };
  const url = `${env.siteUrl}/services/${service.slug}`;
  const title = service.metaTitle ?? service.title;
  const description = service.metaDescription ?? service.desc1?.slice(0, 160) ?? undefined;
  return {
    title,
    description,
    keywords: service.metaKeywords ?? undefined,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      images: service.mainBannerUrl ? [{ url: service.mainBannerUrl }] : undefined,
    },
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const service = await getService(params.slug);
  if (!service) notFound();

  const url = `${env.siteUrl}/services/${service.slug}`;

  // Related content (fail-soft).
  const [related, latest] = await Promise.all([
    listServices(1, 50).then((r) => r.data).catch(() => []),
    listBlogs(1, 3).then((r) => r.data).catch(() => []),
  ]);
  const relatedServices = related.filter((s) => s.slug !== service.slug).slice(0, 3);

  const faqs = Array.isArray(service.faqs) ? service.faqs : [];
  const sections = Array.isArray(service.sections) ? service.sections : [];

  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    serviceType: service.title,
    description: service.metaDescription ?? service.desc1 ?? undefined,
    provider: { '@type': 'Organization', name: 'Aesparrow Consulting Pvt. Ltd.', url: env.siteUrl },
    areaServed: 'Worldwide',
    url,
    ...(service.subServices.length > 0
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: service.title,
            itemListElement: service.subServices.map((sub) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Service', name: sub.title },
            })),
          },
        }
      : {}),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: env.siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Services', item: `${env.siteUrl}/services` },
      { '@type': 'ListItem', position: 3, name: service.title, item: url },
    ],
  };

  const faqJsonLd =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        }
      : null;

  return (
    <main className="min-h-screen bg-[#0a1a33]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {faqJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      )}

      <SiteHeader />

      <PageBanner
        title={service.title}
        imageUrl={HERO_IMAGES[service.slug] ?? service.mainBannerUrl ?? '/images/services/services-banner.jpg'}
        centered
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: service.title },
        ]}
      />

      <div className="mx-auto max-w-6xl px-6 pb-24 pt-14">
        {/* Intro + quick-quote sidebar */}
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Reveal direction="up">
              {service.desc1 && <p className="text-lg leading-relaxed text-slate-200">{service.desc1}</p>}
              {service.desc2 && <p className="mt-4 leading-relaxed text-slate-300">{service.desc2}</p>}
            </Reveal>
          </div>
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-white/10 bg-white/5 p-6">
              <ServiceLeadForm service={service.title} />
            </div>
          </div>
        </div>

        {/* Feature image band — visual break with a distinct in-body image */}
        {(SECONDARY_IMAGES[service.slug] ?? service.mainBannerUrl) && (
          <Reveal direction="up">
            <div className="relative mt-14 h-56 overflow-hidden rounded-2xl border border-white/10 sm:h-72">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={SECONDARY_IMAGES[service.slug] ?? service.mainBannerUrl ?? ''}
                alt={service.title}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/50 to-slate-950/10" />
              <div className="absolute inset-y-0 left-0 flex max-w-lg flex-col justify-center p-8">
                <p className="text-xl font-bold text-white sm:text-2xl">{service.title} — done right, the first time.</p>
                <p className="mt-2 text-sm text-slate-300">Senior practitioners. Verified findings. Free re-test.</p>
              </div>
            </div>
          </Reveal>
        )}

        {/* Rich landing-page sections (methodology, scope, framework mappings, deliverables) */}
        {sections.length > 0 && (
          <div className="mt-16 space-y-14">
            {sections.map((sec, si) => (
              <Reveal key={si} direction="up">
                <section>
                  <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{sec.title}</h2>
                  {sec.description && <p className="mt-3 max-w-3xl leading-relaxed text-slate-300">{sec.description}</p>}
                  {Array.isArray(sec.items) && sec.items.length > 0 && (
                    sec.kind === 'list' ? (
                      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                        {sec.items.map((it, ii) => (
                          <li key={ii} className="flex items-start gap-2 text-slate-300">
                            <Check className="mt-1 h-4 w-4 shrink-0 text-brand-400" />
                            <span>
                              <span className="font-medium text-white">{it.title}</span>
                              {it.description ? ` — ${it.description}` : ''}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {sec.items.map((it, ii) => (
                          <div key={ii} className="rounded-xl border border-white/10 bg-white/5 p-5">
                            <span className="font-mono text-xs tracking-widest text-brand-300">
                              {String(ii + 1).padStart(2, '0')}
                            </span>
                            <h3 className="mt-1.5 font-semibold text-white">{it.title}</h3>
                            {it.description && <p className="mt-1 text-sm leading-relaxed text-slate-400">{it.description}</p>}
                          </div>
                        ))}
                      </div>
                    )
                  )}
                </section>
              </Reveal>
            ))}
          </div>
        )}

        {/* Sub-services */}
        {service.subServices.length > 0 && (
          <section className="mt-16">
            <Reveal direction="up">
              <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">What We Deliver</h2>
            </Reveal>
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {service.subServices.map((sub, i) => (
                <Reveal key={sub.id} direction="up" delay={(i % 2) * 0.12}>
                  <Link
                    href={`/services/${service.slug}/${sub.slug}`}
                    className="group block h-full overflow-hidden rounded-xl border border-white/10 bg-white/5 transition hover:border-brand-400/40"
                  >
                    {sub.subImgUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={sub.subImgUrl}
                        alt={sub.title}
                        className="h-40 w-full object-cover opacity-90 transition duration-300 group-hover:scale-[1.03] group-hover:opacity-100"
                      />
                    )}
                    <div className="flex items-start justify-between p-5">
                      <div>
                        <h3 className="font-semibold text-white">{sub.title}</h3>
                        {sub.subTitle && <p className="mt-1 text-sm text-slate-400">{sub.subTitle}</p>}
                      </div>
                      <ArrowUpRight className="h-5 w-5 shrink-0 text-slate-500 transition group-hover:text-brand-300" />
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {/* Why choose */}
        {Array.isArray(service.whyChoose) && service.whyChoose.length > 0 && (
          <section className="mt-16">
            <Reveal direction="up">
              <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {service.whyChooseTitle ?? 'Why Choose AESPARROW?'}
              </h2>
            </Reveal>
            <div className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {service.whyChoose.map((w, i) => (
                <Reveal key={i} direction="up" delay={(i % 4) * 0.1}>
                  <div className="relative h-full rounded-xl bg-white p-6 pt-8 shadow-lg">
                    {'icon' in w && typeof w.icon === 'string' && w.icon ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={w.icon} alt="" className="h-12 w-12 object-contain" />
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
                        {i + 1}
                      </span>
                    )}
                    <h3 className="mt-4 text-lg font-bold text-slate-900">{w.title}</h3>
                    <p className="mt-2 text-slate-600">{w.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {/* Conclusion */}
        {service.conclusion && (
          <Reveal direction="up">
            <p className="mt-16 rounded-2xl border border-white/10 bg-white/5 p-7 leading-relaxed text-slate-200">
              {service.conclusion}
            </p>
          </Reveal>
        )}

        {/* FAQs */}
        {faqs.length > 0 && (
          <section className="mt-16">
            <Reveal direction="up">
              <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Frequently Asked Questions
              </h2>
            </Reveal>
            <Reveal direction="up" delay={0.1}>
              <div className="mx-auto mt-8 max-w-3xl divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/5">
                {faqs.map((f, i) => (
                  <details key={i} className="group p-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-100 transition group-open:text-white">
                      {f.question}
                      <span className="shrink-0 text-brand-300 transition-transform duration-300 group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-3 leading-relaxed text-slate-300">{f.answer}</p>
                  </details>
                ))}
              </div>
            </Reveal>
          </section>
        )}

        {/* Lead-form CTA */}
        <section id="quote" className="mt-16 grid gap-8 rounded-2xl border border-brand-400/20 bg-brand-500/5 p-8 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">Ready to secure {service.title.toLowerCase()}?</h2>
            <p className="mt-3 leading-relaxed text-slate-300">
              Book a free, no-obligation consultation with an Aesparrow practitioner. We&rsquo;ll scope your
              needs, explain the approach, and share indicative timelines — no sales script.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={telUrl} className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 font-semibold text-white transition hover:bg-brand-400">
                <Phone className="h-4 w-4" /> Call now
              </a>
              <Link href="/contact" className="rounded-full border border-white/25 px-6 py-3 font-semibold text-slate-100 transition hover:bg-white/10">
                Contact page
              </Link>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-6">
            <ServiceLeadForm service={service.title} />
          </div>
        </section>

        {/* Related services */}
        {relatedServices.length > 0 && (
          <section className="mt-16">
            <h2 className="text-xl font-bold text-white">Related services</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {relatedServices.map((s) => (
                <Link
                  key={s.id}
                  href={`/services/${s.slug}`}
                  className="group rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-brand-400/40"
                >
                  <h3 className="font-semibold text-white group-hover:text-brand-200">{s.title}</h3>
                  {s.desc1 && <p className="mt-1 line-clamp-2 text-sm text-slate-400">{s.desc1}</p>}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Related blogs */}
        {latest.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl font-bold text-white">From our blog</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {latest.map((b) => (
                <Link
                  key={b.id}
                  href={`/blogs/${b.slug}`}
                  className="group rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-brand-400/40"
                >
                  <h3 className="font-semibold text-white group-hover:text-brand-200">{b.title}</h3>
                  {b.description && <p className="mt-1 line-clamp-2 text-sm text-slate-400">{b.description}</p>}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <SiteFooter />
    </main>
  );
}
