import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { listServices } from '@/lib/services';
import { FALLBACK_SERVICES_TREE } from '@/lib/services-fallback';
import { env } from '@/lib/env';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Reveal } from '@/components/reveal';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Cybersecurity Services',
  description:
    'Aesparrow Consulting services: penetration testing (VAPT), security advisory, compliance, audit readiness, and managed protection for modern enterprises.',
  alternates: { canonical: `${env.siteUrl}/services` },
  openGraph: {
    title: 'Cybersecurity Services · Aesparrow Consulting',
    description: 'Penetration testing, advisory, compliance, and managed protection.',
    url: `${env.siteUrl}/services`,
  },
};

export default async function ServicesPage() {
  let services: Awaited<ReturnType<typeof listServices>>['data'] = [];
  let failed = false;
  try {
    services = (await listServices()).data;
  } catch {
    failed = true;
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-brand-950">
      <SiteHeader />

      <section className="mx-auto max-w-6xl px-6 pb-8 pt-10">
        <Reveal direction="up">
          <p className="text-sm font-medium uppercase tracking-wider text-brand-300">Services</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            Security services built around real-world threats.
          </h1>
          <p className="mt-4 max-w-2xl text-slate-300">
            From attacker-minded testing to compliance and round-the-clock protection, every service
            below is delivered by practitioners and written up so both your engineers and your board
            know exactly what to do next.
          </p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        {failed || services.length === 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {FALLBACK_SERVICES_TREE.map((svc, i) => (
              <Reveal key={svc.slug} direction="up" delay={(i % 2) * 0.1}>
              <Link
                href={`/services/${svc.slug}`}
                className="group block h-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:-translate-y-1 hover:border-brand-400/40 hover:shadow-xl"
              >
                {svc.mainBannerUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={svc.mainBannerUrl}
                    alt={svc.title}
                    className="h-44 w-full object-cover opacity-90 transition group-hover:opacity-100"
                  />
                )}
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <h2 className="text-xl font-semibold group-hover:text-white">{svc.title}</h2>
                    <ArrowUpRight className="h-5 w-5 text-slate-500 transition group-hover:text-brand-300" />
                  </div>
                  {svc.desc1 && <p className="mt-2 line-clamp-2 text-slate-400">{svc.desc1}</p>}
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {svc.subs.slice(0, 4).map((sub) => (
                      <li
                        key={sub.slug}
                        className="rounded-full bg-brand-500/10 px-3 py-1 text-xs text-brand-200"
                      >
                        {sub.title}
                      </li>
                    ))}
                  </ul>
                </div>
              </Link>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {services.map((svc, i) => (
              <Reveal key={svc.id} direction="up" delay={(i % 2) * 0.1}>
              <Link
                href={`/services/${svc.slug}`}
                className="group block h-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:-translate-y-1 hover:border-brand-400/40 hover:shadow-xl"
              >
                {svc.mainBannerUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={svc.mainBannerUrl}
                    alt={svc.title}
                    className="h-44 w-full object-cover opacity-90 transition group-hover:opacity-100"
                  />
                )}
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <h2 className="text-xl font-semibold group-hover:text-white">{svc.title}</h2>
                    <ArrowUpRight className="h-5 w-5 text-slate-500 transition group-hover:text-brand-300" />
                  </div>
                  {svc.desc1 && <p className="mt-2 line-clamp-2 text-slate-400">{svc.desc1}</p>}
                  {svc.subServices.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {svc.subServices.slice(0, 4).map((sub) => (
                        <li
                          key={sub.id}
                          className="rounded-full bg-brand-500/10 px-3 py-1 text-xs text-brand-200"
                        >
                          {sub.title}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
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
