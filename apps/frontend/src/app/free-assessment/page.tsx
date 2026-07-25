import type { Metadata } from 'next';
import { Clock, Lock, UserCheck } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { PageBanner } from '@/components/page-banner';
import { Reveal } from '@/components/reveal';
import { AssessmentWizard } from '@/components/assessment-wizard';
import { env } from '@/lib/env';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Free Security Assessment & VAPT Scope Estimator',
  description:
    'Get a free VAPT scope and indicative quote in under a minute. Tell us what to test — web, API, mobile, network, cloud or red team — and a senior Aesparrow practitioner replies within one business day.',
  alternates: { canonical: `${env.siteUrl}/free-assessment` },
  openGraph: { title: 'Free Security Assessment | Aesparrow', url: `${env.siteUrl}/free-assessment` },
};

const trust = [
  { icon: Clock, title: 'Under a minute', body: 'Four quick questions — no lengthy forms.' },
  { icon: UserCheck, title: 'Senior practitioner reply', body: 'A real expert responds within one business day.' },
  { icon: Lock, title: 'No obligation', body: 'Confidential, and there is no pressure to buy.' },
];

export default function FreeAssessmentPage() {
  return (
    <main className="min-h-screen bg-[#0a1a33]">
      <SiteHeader />
      <PageBanner
        title="Free Security Assessment"
        subtitle="Tell us what you want tested and get an indicative VAPT scope & quote — free, in under a minute."
        imageUrl="/images/services/services-banner.jpg"
      />

      <section className="mx-auto max-w-4xl px-6 pb-6 pt-12">
        <Reveal direction="up">
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            {trust.map((t) => {
              const Icon = t.icon;
              return (
                <div key={t.title} className="rounded-xl border border-white/10 bg-white/5 p-4 text-center">
                  <Icon className="mx-auto h-6 w-6 text-brand-400" />
                  <p className="mt-2 text-sm font-semibold text-white">{t.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{t.body}</p>
                </div>
              );
            })}
          </div>
        </Reveal>
        <Reveal direction="up" delay={0.1}>
          <AssessmentWizard />
        </Reveal>
      </section>

      <SiteFooter />
    </main>
  );
}
