import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight, Check, GraduationCap, ShieldCheck, Users, Terminal, Handshake, Award,
  Camera, Sparkles, type LucideIcon,
} from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { PageBanner } from '@/components/page-banner';
import { Reveal } from '@/components/reveal';
import { HiringTimeline } from '@/components/careers/hiring-timeline';
import { JobList } from '@/components/careers/job-list';
import { WHY_JOIN, CANDIDATE_FAQS } from '@/lib/careers-content';
import { listJobs } from '@/lib/careers';
import { getSiteSettings } from '@/lib/cms';
import { env } from '@/lib/env';

interface LifeSetting { culture?: string; values?: string[]; benefits?: string[]; callToAction?: string }
const LIFE_FALLBACK: Required<LifeSetting> = {
  culture:
    'At Aesparrow, security is a team sport. We hire curious, principled people who care about doing the work right — and we give them real, varied problems to solve. We value continuous learning, open knowledge-sharing, and mutual respect over ego.',
  values: ['Integrity in everything we do', 'Continuous learning and growth', 'Collaboration over competition', 'Excellence in every engagement'],
  benefits: ['Hands-on enterprise security work', 'Training and certification support', 'Remote-friendly ways of working', 'A team that celebrates wins together'],
  callToAction: 'Ready to build your career in cybersecurity? Explore our open positions below.',
};

const WHY_ICONS: Record<string, LucideIcon> = {
  'graduation-cap': GraduationCap, 'shield-check': ShieldCheck, users: Users,
  terminal: Terminal, handshake: Handshake, award: Award,
};

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Careers at Aesparrow — Build a Career in Cybersecurity',
  description:
    'Join Aesparrow Consulting. Work on real cybersecurity, VAPT, GRC and audit engagements alongside senior practitioners. See our culture, hiring process and open roles.',
  alternates: { canonical: `${env.siteUrl}/career` },
  openGraph: { title: 'Careers · Aesparrow Consulting', url: `${env.siteUrl}/career` },
};

export default async function CareersPage() {
  const [jobs, settings] = await Promise.all([listJobs().catch(() => []), getSiteSettings().catch(() => ({} as Record<string, unknown>))]);
  const ls = ((settings as { life?: LifeSetting }).life ?? {}) as LifeSetting;
  const life: Required<LifeSetting> = {
    culture: ls.culture ?? LIFE_FALLBACK.culture,
    values: ls.values?.length ? ls.values : LIFE_FALLBACK.values,
    benefits: ls.benefits?.length ? ls.benefits : LIFE_FALLBACK.benefits,
    callToAction: ls.callToAction ?? LIFE_FALLBACK.callToAction,
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: env.siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Careers', item: `${env.siteUrl}/career` },
    ],
  };
  const faqJsonLd = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: CANDIDATE_FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    <main className="min-h-screen bg-[#0a1a33]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <SiteHeader />

      <PageBanner
        title="Build your career in cybersecurity"
        subtitle="Do work that matters, with people who care about doing security right."
        imageUrl="/images/career/career-banner.webp"
      />

      {/* Hero CTAs + intro */}
      <section className="mx-auto max-w-4xl px-6 pt-10 text-center">
        <Reveal direction="up">
          <p className="mx-auto max-w-2xl text-lg leading-relaxed text-slate-200">
            Aesparrow is a practitioner-led cybersecurity, VAPT and GRC consultancy. We&rsquo;re always looking for sharp,
            curious people who want to grow their craft on real, varied security work.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a href="#jobs" className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 font-semibold text-white transition hover:bg-brand-400">View open positions <ArrowRight className="h-4 w-4" /></a>
            <a href="#jobs" className="rounded-full border border-white/25 px-6 py-3 font-semibold text-slate-100 transition hover:bg-white/10">Submit your resume</a>
            <Link href="/contact" className="rounded-full border border-white/25 px-6 py-3 font-semibold text-slate-100 transition hover:bg-white/10">Contact HR</Link>
          </div>
        </Reveal>
      </section>

      {/* About working at Aesparrow */}
      <section className="mx-auto max-w-5xl px-6 py-14">
        <Reveal direction="down">
          <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">Life at Aesparrow</h2>
        </Reveal>
        <Reveal direction="up" delay={0.1}>
          <p className="mx-auto mt-5 max-w-3xl text-center leading-relaxed text-slate-300">{life.culture}</p>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <Reveal direction="right">
            <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold text-white">Our core values</h3>
              <ul className="mt-4 space-y-3">
                {life.values.map((v) => (<li key={v} className="flex items-start gap-2 text-slate-300"><Check className="mt-1 h-4 w-4 shrink-0 text-brand-400" /> {v}</li>))}
              </ul>
            </div>
          </Reveal>
          <Reveal direction="left" delay={0.1}>
            <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold text-white">What we offer</h3>
              <ul className="mt-4 space-y-3">
                {life.benefits.map((b) => (<li key={b} className="flex items-start gap-2 text-slate-300"><Award className="mt-1 h-4 w-4 shrink-0 text-brand-400" /> {b}</li>))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Why join */}
      <section className="mx-auto max-w-6xl px-6 pb-14">
        <Reveal direction="down">
          <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">Why join Aesparrow</h2>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {WHY_JOIN.map((w, i) => {
            const Icon = WHY_ICONS[w.icon] ?? Award;
            return (
              <Reveal key={w.title} direction="up" delay={(i % 3) * 0.08}>
                <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-brand-400/40">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300"><Icon className="h-6 w-6" /></span>
                  <h3 className="mt-4 text-lg font-semibold text-white">{w.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{w.body}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Hiring process */}
      <section className="mx-auto max-w-3xl px-6 py-14">
        <Reveal direction="down">
          <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">Our hiring process</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-slate-300">Clear, respectful of your time, and designed to reflect the real work.</p>
        </Reveal>
        <HiringTimeline />
      </section>

      {/* Open positions */}
      <section id="jobs" className="mx-auto max-w-5xl px-6 py-14 scroll-mt-24">
        <Reveal direction="down">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Open positions</h2>
        </Reveal>
        <div className="mt-6">
          <JobList jobs={jobs} />
        </div>
      </section>

      {/* Employee experience (placeholder, honest) */}
      <section className="mx-auto max-w-6xl px-6 py-14">
        <Reveal direction="down">
          <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">Inside the team</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-slate-300">A closer look at our culture, learning programmes and the people behind the work — coming soon.</p>
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {['Team culture', 'Learning programmes', 'Recognition', 'Team activities', 'Employee stories', 'Life at the office'].map((label, i) => (
            <Reveal key={label} direction="up" delay={(i % 3) * 0.08}>
              <div className="flex aspect-video flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-6 text-center">
                <Camera className="h-7 w-7 text-slate-500" />
                <p className="mt-3 text-sm font-medium text-slate-300">{label}</p>
                <p className="mt-1 text-xs text-slate-500">Content coming soon</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Candidate FAQs */}
      <section className="mx-auto max-w-3xl px-6 py-14">
        <Reveal direction="down">
          <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">Candidate FAQs</h2>
        </Reveal>
        <Reveal direction="up" delay={0.1}>
          <div className="mt-8 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/5">
            {CANDIDATE_FAQS.map((f, i) => (
              <details key={i} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-100 group-open:text-white">
                  {f.q}
                  <span className="shrink-0 text-brand-300 transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 leading-relaxed text-slate-300">{f.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Final CTA */}
      <section className="border-t border-white/10 bg-[#0b1e36]">
        <div className="mx-auto max-w-4xl px-6 py-16 text-center">
          <Reveal direction="zoom">
            <Sparkles className="mx-auto h-8 w-8 text-brand-300" />
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">Don&rsquo;t see the right role?</h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-300">{life.callToAction} We&rsquo;re always glad to hear from talented people — send us your resume.</p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              <a href="#jobs" className="rounded-full bg-brand-500 px-7 py-3.5 font-semibold text-white transition hover:bg-brand-400">View open positions</a>
              <Link href="/contact" className="rounded-full border border-white/25 px-7 py-3.5 font-semibold text-slate-100 transition hover:bg-white/10">Contact HR</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
