import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowUpRight, ArrowRight, Check, ShieldCheck, ScrollText, Layers, Phone,
  Landmark, Coins, HeartPulse, Building2, Factory, Cloud, ShoppingCart,
  GraduationCap, RadioTower, Zap, Truck, type LucideIcon,
} from 'lucide-react';
import { env } from '@/lib/env';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { PageBanner } from '@/components/page-banner';
import { Reveal } from '@/components/reveal';
import { FrameworksStrip } from '@/components/frameworks-strip';
import { INDUSTRIES } from '@/lib/industries-content';
import { CONTACT } from '@/lib/lead';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Industries We Serve — Cybersecurity by Sector',
  description:
    'Industry-specific cybersecurity, VAPT and compliance for banking, fintech, healthcare, SaaS, e-commerce, government, manufacturing and more. Tailored to each sector’s threats and regulations.',
  alternates: { canonical: `${env.siteUrl}/industries` },
  openGraph: { title: 'Industries We Serve · Aesparrow', url: `${env.siteUrl}/industries` },
};

const ICONS: Record<string, LucideIcon> = {
  landmark: Landmark, coins: Coins, 'heart-pulse': HeartPulse, 'shield-check': ShieldCheck,
  'building-2': Building2, factory: Factory, cloud: Cloud, 'shopping-cart': ShoppingCart,
  'graduation-cap': GraduationCap, 'radio-tower': RadioTower, zap: Zap, truck: Truck,
};

const WHY_MATTERS = [
  { icon: ShieldCheck, title: 'Threats differ by sector', body: 'A bank fights payment fraud and API abuse; a hospital fights ransomware and PHI exposure. Effective security starts with your specific threat model, not a generic checklist.' },
  { icon: ScrollText, title: 'Regulation is industry-specific', body: 'PCI DSS for payments, HIPAA for healthcare, DPDP and GDPR for personal data. We map every assessment to the frameworks that actually apply to you.' },
  { icon: Layers, title: 'Environments vary widely', body: 'Legacy banking cores, OT/IT convergence in manufacturing, multi-tenant SaaS — testing must be tailored to how your technology is really built and run.' },
];

const WHY_CHOOSE = [
  'Experienced consultants who tailor testing to your sector',
  'Practical, developer-ready remediation guidance',
  'Business-focused reporting your board can act on',
  'A risk-based approach — we fix what matters first',
  'Framework mapping for the regulations you face',
  'Flexible engagement models, from one-off to ongoing',
];

const FAQS = [
  { q: 'Which cybersecurity services are best for banks?', a: 'Financial institutions typically prioritise web, mobile and API penetration testing, cloud and network hardening, and PCI DSS plus ISO 27001 readiness. We tailor the mix to your channels and regulatory obligations.' },
  { q: 'Does every company need VAPT?', a: 'If you run web or mobile applications, APIs, or cloud infrastructure — and especially if you handle customer or payment data — then yes. VAPT is also increasingly required for ISO 27001, SOC 2 and enterprise customer reviews.' },
  { q: 'Which compliance frameworks apply to healthcare?', a: 'Most healthcare organisations focus on HIPAA (for PHI), ISO 27001, and privacy laws such as GDPR and DPDP. We provide readiness, risk analysis and safeguards — certification/attestation is issued by the relevant accredited body.' },
  { q: 'How often should organisations perform security assessments?', a: 'At least annually, and after significant changes to applications or infrastructure. High-risk or fast-changing environments (fintech, SaaS) often benefit from more frequent testing.' },
  { q: 'Can Aesparrow help with internal audits?', a: 'Yes. We act as your independent internal auditor for ISO 27001 (Clause 9.2) and perform ITGC and third-party risk assessments — separate from, and in preparation for, any external certification audit.' },
  { q: 'Do you provide implementation support for ISO 27001?', a: 'Yes — end to end: gap assessment, risk treatment, ISMS build, documentation and audit readiness. Note that Aesparrow is a consulting partner, not a certification body; the certificate is issued by an independent accredited certification body.' },
  { q: 'What is the difference between VAPT and Red Teaming?', a: 'VAPT finds and proves vulnerabilities in a defined scope. Red teaming is goal-based adversary simulation that tests whether your people and tooling detect and stop a determined attacker. Mature organisations use both.' },
  { q: 'Do you tailor testing to our specific industry?', a: 'Always. We scope every engagement to your sector’s threats, technology and regulations — for example OT/IT segmentation for manufacturing, or checkout and payment security for e-commerce.' },
  { q: 'Are you CERT-In empanelled or a certification body?', a: 'No. Aesparrow is a cybersecurity consulting, VAPT and GRC firm — not a certification body, not CERT-In empanelled, not CREST accredited and not a PCI QSA. We prepare you; certification is issued by the relevant accredited organisation.' },
  { q: 'Can you help startups on a limited budget?', a: 'Yes. We offer flexible, risk-based engagements and virtual CISO support so growing companies get enterprise-grade guidance without an enterprise-sized team.' },
];

export default function IndustriesPage() {
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: env.siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Industries', item: `${env.siteUrl}/industries` },
    ],
  };
  const faqJsonLd = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  const wa = `https://wa.me/${CONTACT.whatsapp}`;

  return (
    <main className="min-h-screen bg-[#0a1a33]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <SiteHeader />

      <PageBanner
        title="Industries We Serve"
        subtitle="Cybersecurity, VAPT and compliance tailored to your sector’s threats, technology and regulations."
        imageUrl="/images/industries/industries-banner.jpg"
      />

      {/* Hero CTAs */}
      <section className="mx-auto max-w-6xl px-6 pt-10">
        <Reveal direction="up">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 font-semibold text-white transition hover:bg-brand-400">
              Talk to an expert <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/free-assessment" className="rounded-full border border-white/25 px-6 py-3 font-semibold text-slate-100 transition hover:bg-white/10">
              Free security assessment
            </Link>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 font-semibold text-white transition hover:bg-[#1ebe5b]">
              Chat on WhatsApp
            </a>
          </div>
        </Reveal>
      </section>

      {/* Why industry-specific matters */}
      <section className="mx-auto max-w-6xl px-6 py-14">
        <Reveal direction="down">
          <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">Why industry-specific cybersecurity matters</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-slate-300">
            Security is never one-size-fits-all. The right programme reflects your sector’s real threats and the rules you must meet.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {WHY_MATTERS.map((w, i) => {
            const Icon = w.icon;
            return (
              <Reveal key={w.title} direction="up" delay={(i % 3) * 0.1}>
                <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300"><Icon className="h-6 w-6" /></span>
                  <h3 className="mt-4 text-lg font-semibold text-white">{w.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{w.body}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Industry cards */}
      <section className="mx-auto max-w-6xl px-6 pb-6">
        <Reveal direction="down">
          <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">Industries we secure</h2>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {INDUSTRIES.map((ind, i) => {
            const Icon = ICONS[ind.icon] ?? Building2;
            return (
              <Reveal key={ind.slug} direction="up" delay={(i % 3) * 0.08}>
                <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/5 p-6 transition duration-300 hover:-translate-y-1 hover:border-brand-400/40 hover:shadow-xl">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg"><Icon className="h-6 w-6" /></span>
                    <h3 className="text-lg font-bold text-white">{ind.name}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{ind.overview}</p>

                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-rose-300/80">Common risks</p>
                  <ul className="mt-1.5 space-y-1">
                    {ind.risks.slice(0, 3).map((r) => (
                      <li key={r} className="text-[13px] text-slate-300">• {r}</li>
                    ))}
                  </ul>

                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-brand-300/80">Compliance</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {ind.compliance.map((c) => (
                      <span key={c} className="rounded-full bg-brand-500/10 px-2.5 py-0.5 text-[11px] text-brand-200">{c}</span>
                    ))}
                  </div>

                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80">Recommended</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {ind.services.slice(0, 3).map((sv) => (
                      <Link key={sv.href} href={sv.href} className="rounded-full border border-white/10 px-2.5 py-0.5 text-[11px] text-slate-300 transition hover:border-brand-400/40 hover:text-white">{sv.label}</Link>
                    ))}
                  </div>

                  <Link href={`/industries/${ind.slug}`} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-300 transition hover:text-brand-200">
                    Learn more <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Comparison table */}
      <section className="mx-auto max-w-6xl px-6 py-14">
        <Reveal direction="down">
          <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">Industry challenges at a glance</h2>
        </Reveal>
        <Reveal direction="up" delay={0.1}>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-white/5 text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">Industry</th>
                  <th className="px-4 py-3 font-semibold">Common threats</th>
                  <th className="px-4 py-3 font-semibold">Key compliance</th>
                  <th className="px-4 py-3 font-semibold">Recommended services</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {INDUSTRIES.map((ind) => (
                  <tr key={ind.slug} className="align-top hover:bg-white/[0.03]">
                    <td className="px-4 py-3 font-medium text-white">
                      <Link href={`/industries/${ind.slug}`} className="hover:text-brand-300">{ind.name}</Link>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{ind.risks.slice(0, 3).join(', ')}</td>
                    <td className="px-4 py-3 text-slate-400">{ind.compliance.join(', ')}</td>
                    <td className="px-4 py-3 text-slate-400">{ind.services.slice(0, 3).map((s) => s.label).join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </section>

      <FrameworksStrip />

      {/* Why choose */}
      <section className="mx-auto max-w-6xl px-6 py-14">
        <Reveal direction="down">
          <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">Why choose Aesparrow</h2>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {WHY_CHOOSE.map((w, i) => (
            <Reveal key={w} direction="up" delay={(i % 2) * 0.08}>
              <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-slate-200">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-400" /><span>{w}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="mx-auto max-w-3xl px-6 py-14">
        <Reveal direction="down">
          <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">Frequently asked questions</h2>
        </Reveal>
        <Reveal direction="up" delay={0.1}>
          <div className="mt-8 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/5">
            {FAQS.map((f, i) => (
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
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Secure your industry with confidence</h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-300">Book a free consultation with a senior practitioner who understands your sector.</p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              <Link href="/contact" className="rounded-full bg-brand-500 px-7 py-3.5 font-semibold text-white transition hover:bg-brand-400">Book a free consultation</Link>
              <a href={`tel:${CONTACT.phone}`} className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 font-semibold text-slate-100 transition hover:bg-white/10"><Phone className="h-4 w-4" /> Call an expert</a>
            </div>
          </Reveal>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
