import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Reveal } from '@/components/reveal';
import { env } from '@/lib/env';
import type { Paginated } from '@/lib/blog';

export const revalidate = 120;

interface Faq {
  id: string;
  question: string;
  answer: string;
  category: string | null;
}

// Shown when the CMS is unreachable so the page (and its FAQ rich-result
// markup) is never empty. Mirrors prisma/seed.ts.
const FALLBACK_FAQS: Faq[] = [
  { id: 'f1', category: 'Services', question: 'What exactly is VAPT, and do we need it?', answer: 'VAPT stands for Vulnerability Assessment and Penetration Testing. In plain terms, we look for the security weaknesses in your applications, networks, and cloud, then safely prove which ones a real attacker could actually exploit. If you handle customer data, take payments, or are asked for a security report by clients or auditors, VAPT is usually where you start.' },
  { id: 'f2', category: 'Engagement', question: 'How long does a typical engagement take?', answer: 'Most assessments run one to three weeks, depending on how large and complex the target is. We scope the work and agree a timeline with you before anything begins, so there are no surprises and your team can plan around it.' },
  { id: 'f3', category: 'Engagement', question: 'Will testing disrupt our live systems?', answer: 'We design engagements to avoid downtime. Higher-risk tests are scheduled in maintenance windows or run against staging environments, and we keep a direct line open to your team throughout so anything unexpected is caught immediately.' },
  { id: 'f4', category: 'Compliance', question: 'Can you help us get ISO 27001 or SOC 2 certified?', answer: 'Yes. We support you end to end — gap assessment, control design, policies, evidence, and audit readiness — so certification becomes a milestone you hit on schedule rather than a scramble. We also help you keep the certification once you have it.' },
  { id: 'f5', category: 'Services', question: 'What do we actually receive at the end?', answer: 'A clear report written for two audiences: an executive summary your leadership can act on, and detailed, reproducible findings your engineers can fix — each ranked by real business impact. We walk you through it, and we re-test the fixes at no extra cost.' },
  { id: 'f6', category: 'Incident Response', question: 'We think we have been breached. Can you help right now?', answer: 'Yes. Our incident response team can help you contain the incident, understand what happened, preserve evidence, and get back to business — then work with you to close the gap that let it happen. Reach out through our contact page and mark it urgent.' },
];

async function getFaqs(): Promise<Faq[]> {
  try {
    const res = await fetch(`${env.serverApiUrl}/faqs?pageSize=100`, {
      next: { revalidate: 120 },
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return FALLBACK_FAQS;
    const data = ((await res.json()) as Paginated<Faq>).data;
    return data.length > 0 ? data : FALLBACK_FAQS;
  } catch {
    return FALLBACK_FAQS;
  }
}

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description: 'Answers to common questions about Aesparrow Consulting’s cybersecurity, compliance, and audit services.',
  alternates: { canonical: `${env.siteUrl}/faqs` },
};

export default async function FaqsPage() {
  const faqs = await getFaqs();

  // FAQPage structured data for rich results.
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
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-brand-950">
      {faqJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      )}
      <SiteHeader />
      <section className="mx-auto max-w-3xl px-6 pb-8 pt-10">
        <Reveal direction="up">
          <p className="text-sm font-medium uppercase tracking-wider text-brand-300">FAQ</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Questions, answered plainly</h1>
          <p className="mt-4 text-slate-300">
            The things clients ask us most, without the jargon. Don&rsquo;t see yours?{' '}
            <Link href="/contact" className="font-medium text-brand-300 hover:text-brand-200">
              Get in touch
            </Link>{' '}
            and we&rsquo;ll answer it directly.
          </p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-24">
        <Reveal direction="up" delay={0.1}>
          <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/5">
            {faqs.map((f) => (
              <details key={f.id} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium text-slate-100 transition group-open:text-white">
                  {f.question}
                  <span className="shrink-0 text-brand-300 transition-transform duration-300 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 whitespace-pre-line text-slate-300">{f.answer}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>
      <SiteFooter />
    </main>
  );
}
