import type { Metadata } from 'next';
import { telUrl } from '@/lib/lead';
import Link from 'next/link';
import { ShieldCheck, UserCheck, Target, RefreshCw, FileText, Clock, Award, Check, Phone } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { PageBanner } from '@/components/page-banner';
import { Reveal } from '@/components/reveal';
import { AnimatedNumber } from '@/components/animated-number';
import { FrameworksStrip } from '@/components/frameworks-strip';
import { ServiceLeadForm } from '@/components/service-lead-form';
import { env } from '@/lib/env';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Why Choose Aesparrow — Practitioner-Led Cybersecurity',
  description:
    'Why enterprises choose Aesparrow: senior practitioner-led penetration testing, business-risk reporting, free remediation re-tests, and compliance-ready evidence for ISO 27001, SOC 2 & PCI DSS.',
  alternates: { canonical: `${env.siteUrl}/why-aesparrow` },
  openGraph: { title: 'Why Choose Aesparrow', url: `${env.siteUrl}/why-aesparrow` },
};

const differentiators = [
  { icon: UserCheck, title: 'Senior practitioners, never juniors', body: 'Your engagement is delivered by experienced practitioners holding industry-recognized certifications such as OSCP, CEH and ISO/IEC 27001 Lead Auditor — not handed to trainees. You get depth that automated scanners and inexperienced testers simply miss.' },
  { icon: Target, title: 'Business-risk reporting', body: 'Every finding is rated by real business impact and CVSS, with an executive summary your board understands and reproducible detail your engineers can fix. No noise, no raw scanner dumps.' },
  { icon: RefreshCw, title: 'Free remediation re-testing', body: 'Once you have applied fixes, we re-test them and issue an updated report at no extra cost — so you can prove to customers and auditors that the risk is genuinely closed.' },
  { icon: FileText, title: 'Audit-ready evidence', body: 'Reports map cleanly to ISO 27001, SOC 2, PCI DSS and OWASP, so the same assessment satisfies your security questionnaires, certification auditors and customers.' },
  { icon: Clock, title: 'Clear scope & timelines', body: 'We scope every engagement up front with fixed timelines and a single point of contact — no surprises, no scope creep, no disruption to your live systems.' },
  { icon: Award, title: 'Manual-first methodology', body: 'We think like an attacker — chaining small weaknesses into real impact and probing the business logic and access-control flaws that tools cannot find.' },
];

const stats = [
  { label: 'Global Clients', value: 150, suffix: '+' },
  { label: 'Projects Delivered', value: 200, suffix: '+' },
  { label: 'Vulnerabilities Reported', value: 5000, suffix: '+' },
  { label: 'Avg. Risk Reduction', value: 98, suffix: '%' },
];

const process = [
  { step: 'Scope & align', body: 'We agree targets, rules of engagement, timelines and success criteria — mapped to your compliance goals.' },
  { step: 'Assess & exploit', body: 'Senior testers combine tuned tooling with deep manual testing to find and safely prove real-world impact.' },
  { step: 'Report & prioritise', body: 'You receive an executive summary plus reproducible, CVSS-rated findings with specific remediation guidance.' },
  { step: 'Fix & re-test', body: 'We support your team through remediation, then re-test and re-issue the report — proof the risk is closed.' },
];

const guarantees = [
  'Fixed scope and timeline agreed before any work begins',
  'No downtime — higher-risk tests scheduled or run against staging',
  'Direct access to the tester who did the work, not an account manager',
  'Free re-test of remediated findings',
  'Confidential handling of all data under a clear retention policy',
];

const faqs = [
  { question: 'What makes Aesparrow different from a scanner or a cheap pentest?', answer: 'Automated scanners and junior testers surface the obvious. Our senior practitioners manually test the flaws that actually get organisations breached — broken access control, business-logic abuse, and chained vulnerabilities — then verify and prioritise everything by business impact.' },
  { question: 'Will your report satisfy our auditors and customers?', answer: 'Yes. Reports map to ISO 27001, SOC 2, PCI DSS and OWASP, with an executive summary for leadership and reproducible technical detail for engineers — the same evidence works for certification audits and customer security questionnaires.' },
  { question: 'Do you re-test after we fix the issues?', answer: 'Always, and it is included. Once you have applied fixes we re-test them and re-issue the report confirming the risks are closed.' },
  { question: 'How quickly can you start?', answer: 'Most engagements can be scoped within a day and scheduled within a week or two. Reach out and we will align on timelines that fit your release cadence.' },
];

export default function WhyAesparrowPage() {
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: env.siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Why Aesparrow', item: `${env.siteUrl}/why-aesparrow` },
    ],
  };
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  };

  return (
    <main className="min-h-screen bg-[#0a1a33]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <SiteHeader />

      <PageBanner
        title="Why Choose Aesparrow"
        subtitle="Senior practitioner-led security that your customers trust and your board can measure."
        imageUrl="/images/about/choose-us.jpg"
      />

      <section className="mx-auto max-w-6xl px-6 pb-4 pt-14">
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Reveal direction="up">
              <p className="text-sm font-medium uppercase tracking-wider text-brand-300">Practitioner-led. Business-focused.</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Security you can prove — not a PDF you file away
              </h2>
              <p className="mt-4 leading-relaxed text-slate-300">
                Aesparrow is a cybersecurity consulting firm built around a simple idea: an assessment is only
                valuable if it removes real risk. We combine attacker-minded manual testing with clear,
                business-focused reporting, so your teams know exactly what to fix first — and can prove to
                customers, auditors and your board that it is done. No junior testers, no scanner dumps, no jargon.
              </p>
            </Reveal>
          </div>
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-white/10 bg-white/5 p-6">
              <ServiceLeadForm service="Security consultation" />
            </div>
          </div>
        </div>
      </section>

      {/* Differentiators */}
      <section className="mx-auto max-w-6xl px-6 py-14">
        <Reveal direction="down">
          <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">What sets us apart</h2>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {differentiators.map((d, i) => {
            const Icon = d.icon;
            return (
              <Reveal key={d.title} direction="up" delay={(i % 3) * 0.1}>
                <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:border-brand-400/40 hover:shadow-xl">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-white">{d.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{d.body}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Stats band */}
      <section className="relative bg-cover bg-center" style={{ backgroundImage: "url('/images/home/bm1.jpg')" }}>
        <div className="absolute inset-0 bg-slate-950/85" />
        <div className="relative mx-auto max-w-6xl px-6 py-16">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((s, i) => (
              <Reveal key={s.label} direction="up" delay={i * 0.1}>
                <div className="text-center">
                  <p className="text-4xl font-bold text-white sm:text-5xl">
                    <AnimatedNumber value={s.value} suffix={s.suffix} />
                  </p>
                  <p className="mt-2 text-sm text-slate-300">{s.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <Reveal direction="down">
          <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">How we work</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-slate-300">
            A structured, repeatable engagement — refined across hundreds of assessments.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {process.map((p, i) => (
            <Reveal key={p.step} direction="up" delay={(i % 4) * 0.1}>
              <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6">
                <span className="font-mono text-sm tracking-widest text-brand-300">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 font-semibold text-white">{p.step}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{p.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <FrameworksStrip />

      {/* Guarantees + FAQ */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          <Reveal direction="right">
            <div>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">Our promise to you</h2>
              <ul className="mt-6 space-y-3">
                {guarantees.map((g) => (
                  <li key={g} className="flex items-start gap-3 text-slate-300">
                    <Check className="mt-1 h-5 w-5 shrink-0 text-brand-400" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal direction="left" delay={0.1}>
            <div>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">Questions, answered</h2>
              <div className="mt-6 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/5">
                {faqs.map((f, i) => (
                  <details key={i} className="group p-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-100 group-open:text-white">
                      {f.question}
                      <span className="shrink-0 text-brand-300 transition-transform duration-300 group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">{f.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-white/10 bg-[#0b1e36]">
        <div className="mx-auto max-w-4xl px-6 py-16 text-center">
          <Reveal direction="zoom">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">See what a real assessment reveals</h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-300">
              Book a free, no-obligation consultation with a senior Aesparrow practitioner.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-7 py-3.5 font-semibold text-white transition hover:bg-brand-400">
                Book a free consultation
              </Link>
              <a href={telUrl} className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 font-semibold text-slate-100 transition hover:bg-white/10">
                <Phone className="h-4 w-4" /> Call an expert
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
