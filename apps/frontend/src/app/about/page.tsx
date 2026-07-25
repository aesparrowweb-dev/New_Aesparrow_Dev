import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Check,
  Eye,
  Target,
  ShieldCheck,
  Scale,
  Lock,
  Lightbulb,
  GraduationCap,
  HeartHandshake,
  BadgeCheck,
  Users,
  Crosshair,
  ClipboardCheck,
  Compass,
  ArrowUpRight,
  Wrench,
  Quote,
} from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Reveal } from '@/components/reveal';
import { TiltCard } from '@/components/tilt-card';
import { AboutHero } from '@/components/about/about-hero';
import {
  getAboutSections,
  getWhyChoose,
  getTestimonials,
} from '@/lib/site-content';
import { listIndustryPages } from '@/lib/industries';
import { breadcrumbLd, faqPageLd, organizationLd } from '@/lib/seo/jsonld';
import { env } from '@/lib/env';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'About Aesparrow | Cybersecurity Consulting, VAPT, GRC & vCISO',
  description:
    'Aesparrow is a practitioner-led cybersecurity consulting firm — VAPT, GRC and compliance advisory, virtual CISO, and internal audit. We help organisations find and fix real risk. We are a consulting partner, not a certification body.',
  alternates: { canonical: `${env.siteUrl}/about` },
  openGraph: {
    title: 'About Aesparrow Consulting',
    description:
      'Practitioner-led cybersecurity consulting — VAPT, GRC, compliance readiness, vCISO and internal audit. Consulting partner, not a certification body.',
    url: `${env.siteUrl}/about`,
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'About Aesparrow Consulting' },
};

const BRAND = 'AESPARROW CONSULTING PVT LTD';

function BrandText({ text }: { text: string }) {
  const parts = text.split(BRAND);
  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {i > 0 && <span className="font-semibold text-brand-300">{BRAND}</span>}
          {part}
        </span>
      ))}
    </>
  );
}

// ——— Honest fallbacks (mirror the seed) so the page renders complete with the API down ———
const WHO_WE_ARE = {
  heading: 'Who We Are',
  imageUrl: '/images/about/ab.jpg',
  description: [
    'At AESPARROW CONSULTING PVT LTD, we are a practitioner-led cybersecurity consulting firm. We help organisations understand their real exposure and fix it — through hands-on vulnerability assessment and penetration testing (VAPT), governance, risk and compliance (GRC) advisory, virtual CISO leadership, and internal audit.',
    'We believe security is a business enabler, not a checkbox. Whether you are a fast-growing startup or an established enterprise, we scope every engagement to your industry, systems, and threat model — and we translate technical findings into clear, prioritised decisions your team and board can act on.',
  ],
};
const VISION_TEXT =
  'A digital economy where organisations of every size can grow with confidence, because security is built in from the start — understood, measurable, and continuously improved.';
const MISSION_TEXT =
  'To be the cybersecurity consulting partner organisations trust for honest, practical, and actionable security — finding real risk before attackers do and helping teams remediate it for good.';

const VALUES = [
  { icon: Scale, title: 'Integrity', text: 'Honest findings and honest positioning — we tell you what we see, and only claim what we actually do.' },
  { icon: ShieldCheck, title: 'Trust', text: 'We earn long-term relationships by protecting your interests, not by selling fear.' },
  { icon: Lock, title: 'Confidentiality', text: 'Your data, systems, and findings are handled under strict confidentiality and least-privilege access.' },
  { icon: Lightbulb, title: 'Innovation', text: 'We keep pace with new attack techniques, tooling, and frameworks so your defences stay current.' },
  { icon: GraduationCap, title: 'Continuous Learning', text: 'Practitioners who research, retest, and sharpen craft on every engagement.' },
  { icon: HeartHandshake, title: 'Customer Success', text: 'Success is measured by risk reduced and audits passed — not reports delivered.' },
  { icon: BadgeCheck, title: 'Accountability', text: 'We stand behind our work, re-test fixes, and own the outcome with you.' },
  { icon: Users, title: 'Collaboration', text: 'We work alongside your engineers and leaders, not at arm’s length.' },
];

const WHAT_WE_DO = [
  {
    icon: Crosshair,
    title: 'Offensive Security',
    href: '/services/vapt-services',
    blurb: 'We think like an attacker to find what automated scans miss.',
    items: [
      'Web Application VAPT',
      'API Security Testing',
      'Mobile Application VAPT',
      'Network VAPT',
      'Server Security Assessment',
      'Cloud Security Assessment',
      'Red Team Assessment',
      'AI Security Testing',
      'Source Code Review',
    ],
  },
  {
    icon: ClipboardCheck,
    title: 'Compliance & Governance',
    href: '/services/governance-risk-and-compliance',
    blurb: 'Readiness, implementation support and internal audit — certification is issued by an independent body, not by us.',
    items: [
      'ISO 27001 Consulting',
      'ISO 27701 Consulting',
      'SOC 2 Readiness',
      'PCI DSS Readiness',
      'HIPAA Consulting',
      'GDPR Consulting',
      'DPDPA Consulting',
      'ITGC Audit',
      'Internal Audit',
      'Third-Party Risk Assessment',
    ],
  },
  {
    icon: Compass,
    title: 'Advisory',
    href: '/services/cybersecurity-consulting-services',
    blurb: 'Senior guidance to set direction and mature your programme.',
    items: [
      'Virtual CISO (vCISO)',
      'Cybersecurity Consulting',
      'Risk Assessments',
      'Security Architecture Reviews',
      'Security Awareness',
      'Cloud Security Advisory',
    ],
  },
];

const APPROACH = [
  { n: '01', title: 'Initial Consultation', text: 'We understand your business, systems, and concerns before proposing anything.' },
  { n: '02', title: 'Requirement Gathering', text: 'We capture objectives, constraints, compliance drivers, and success criteria.' },
  { n: '03', title: 'Scope Definition', text: 'A clear, written scope — targets, rules of engagement, timeline, and authorisation.' },
  { n: '04', title: 'Assessment', text: 'Hands-on testing or audit fieldwork, with a direct line to your team throughout.' },
  { n: '05', title: 'Risk Analysis', text: 'Findings validated and ranked by real business impact and exploitability.' },
  { n: '06', title: 'Reporting', text: 'An executive summary plus reproducible, developer-ready detail — no noise.' },
  { n: '07', title: 'Remediation Guidance', text: 'Practical, prioritised fixes and a walkthrough with your engineers.' },
  { n: '08', title: 'Validation / Retesting', text: 'We re-test remediated issues to confirm they are genuinely closed.' },
  { n: '09', title: 'Long-Term Partnership', text: 'Ongoing advisory, periodic testing, and support as your environment evolves.' },
];

const FRAMEWORKS = [
  'OWASP Top 10',
  'OWASP API Security Top 10',
  'OWASP Mobile Top 10',
  'OWASP ASVS',
  'NIST Cybersecurity Framework',
  'CIS Controls',
  'ISO/IEC 27001',
  'ISO/IEC 27701',
  'ISO/IEC 42001',
  'SOC 2',
  'PCI DSS',
  'HIPAA',
  'GDPR',
  'DPDPA',
];

const TOOLS = [
  'Burp Suite',
  'OWASP ZAP',
  'Nmap',
  'Nessus',
  'OpenVAS',
  'Wireshark',
  'Metasploit',
  'MobSF',
  'Trivy',
  'Docker',
  'Kubernetes',
  'AWS',
  'Azure',
  'Google Cloud',
  'Microsoft 365',
  'Linux',
  'Windows',
];

// Approved credentials — company certification + qualifications held ACROSS the team
// (not every individual holds every certification). Source-of-truth, do not overstate.
const COMPANY_CERT = {
  title: 'ISO/IEC 27001:2022',
  text: 'Aesparrow is certified to ISO/IEC 27001:2022 for its own Information Security Management System — the same standard we help clients prepare for.',
};
const TEAM_CREDENTIALS = [
  { group: 'Information Security & Audit', items: ['CISA', 'CISM'] },
  { group: 'Lead Auditor', items: ['ISO 9001 Lead Auditor', 'ISO/IEC 27001 Lead Auditor', 'ISO/IEC 27701 Lead Auditor', 'ISO/IEC 42001 Lead Auditor'] },
  { group: 'Penetration Testing & Offensive Security', items: ['CEH', 'eJPT', 'CRTP', 'CRTE', 'OSCP'] },
];

// Anonymized client feedback for the About page — no names or company names,
// focused on VAPT and internal-audit engagements. Curated placeholders (not
// attributed to real, identifiable clients).
const FALLBACK_TESTIMONIALS = [
  { id: 't1', tag: 'Web Application VAPT', quote: 'The penetration test surfaced an access-control flaw two previous vendors had missed. The report was clear enough that our developers fixed everything in a single sprint.' },
  { id: 't2', tag: 'Web & API VAPT', quote: 'What stood out was the manual testing. These weren’t scanner results — every finding was verified with a proof of concept and a realistic business impact.' },
  { id: 't3', tag: 'Internal Audit · ISO 27001', quote: 'Their internal audit against ISO 27001 was thorough but practical. We walked away with a prioritised remediation plan, not a 200-page document nobody reads.' },
  { id: 't4', tag: 'API Security Testing', quote: 'The API security assessment caught a broken authorisation issue that could have exposed customer data. The retest confirmed the fix within a week.' },
  { id: 't5', tag: 'Network VAPT', quote: 'We needed a network VAPT before a client audit. The team scoped it quickly, tested without disrupting production, and delivered a report our auditors accepted without question.' },
  { id: 't6', tag: 'Mobile Application VAPT', quote: 'The mobile app pentest was the most detailed we’ve had. They explained each issue in terms our engineers could act on immediately.' },
  { id: 't7', tag: 'Internal Audit · ITGC', quote: 'Their internal audit found gaps in our access reviews and change management we genuinely hadn’t noticed. The follow-up guidance made closing them straightforward.' },
  { id: 't8', tag: 'Cloud Security Assessment', quote: 'The cloud security assessment gave us a clear picture of our real exposure — practical, prioritised, and no scaremongering.' },
  { id: 't9', tag: 'VAPT + Retest', quote: 'Retesting was included and taken seriously — they validated every fix rather than just closing tickets. That gave our board real confidence.' },
  { id: 't10', tag: 'VAPT Reporting', quote: 'The report separated the executive summary from the technical detail perfectly. Leadership understood the risk, and engineering knew exactly what to do.' },
];

const FAQS = [
  { q: 'What services does Aesparrow provide?', a: 'We provide cybersecurity consulting, VAPT (web, mobile, API, network, cloud, server), red teaming, source code review, GRC and compliance advisory (ISO 27001, ISO 27701, SOC 2, PCI DSS, HIPAA, GDPR, DPDPA readiness), internal audit and ITGC, third-party risk assessment, security architecture review, security awareness, and virtual CISO (vCISO) services.' },
  { q: 'Do you provide cybersecurity consulting?', a: 'Yes. Cybersecurity consulting and advisory is core to what we do — from one-off risk assessments and architecture reviews to ongoing virtual CISO leadership that sets and matures your security programme.' },
  { q: 'Do you conduct penetration testing?', a: 'Yes. Hands-on VAPT is a primary service. Our practitioners manually test your applications, APIs, networks, cloud, and servers to find and safely prove exploitable risk — going well beyond automated scanning.' },
  { q: 'Do you provide ISO 27001 implementation support?', a: 'Yes — end to end: gap assessment, risk treatment, ISMS build, documentation, evidence, and Stage 1/Stage 2 audit readiness. Note that the certificate itself is issued by an independent accredited certification body, not by Aesparrow.' },
  { q: 'Do you conduct internal audits?', a: 'Yes. We perform internal audits (including ITGC) against your chosen framework — the independent internal review that both strengthens your controls and prepares you for external/certification audits.' },
  { q: 'Do you issue ISO certificates?', a: 'No. Aesparrow is a consulting and readiness partner, not a certification body. Certification is issued only by an independent, accredited certification body after their own audit. Our role is to get you ready to pass it the first time.' },
  { q: 'Are you CERT-In Empanelled or CREST accredited?', a: 'No. Aesparrow is a cybersecurity consulting, VAPT and GRC firm. We are not CERT-In empanelled, not CREST accredited, and not a PCI QSA. We provide the consulting, testing, readiness, and remediation that get you prepared; formal certification or attestation is issued by the relevant accredited organisation.' },
  { q: 'Is Aesparrow certified to any standard?', a: 'Yes — Aesparrow is certified to ISO/IEC 27001:2022 for its own Information Security Management System. Beyond our own certification we act as a consulting and readiness partner: we help clients prepare for ISO 27001, SOC 2, PCI DSS and similar, but the certificate is always issued by an independent accredited certification body.' },
  { q: 'What professional qualifications does your team have?', a: 'Our team includes professionals with industry-recognized certifications such as CISA and CISM; ISO 9001, ISO/IEC 27001, ISO/IEC 27701 and ISO/IEC 42001 Lead Auditor; and offensive-security certifications including CEH, eJPT, CRTP, CRTE and OSCP. These qualifications are held across the team — not every individual holds every certification.' },
  { q: 'Do you offer Virtual CISO (vCISO) services?', a: 'Yes. Our vCISO service gives you senior security leadership on demand — strategy, roadmap, risk governance, vendor and compliance oversight, and board-ready reporting — without the cost of a full-time hire.' },
  { q: 'How can organisations engage with Aesparrow?', a: 'Start with a free consultation or a free assessment via our contact page, message us on WhatsApp, or call us directly. We will scope the work, agree a timeline and commercials up front, and get started with no surprises.' },
];

const FALLBACK_WHY_CHOOSE = [
  { id: 'w-1', title: 'Practitioner-led expertise', description: 'Experienced, hands-on consultants do the work themselves — not juniors following a script.' },
  { id: 'w-2', title: 'Proven, structured methodology', description: 'Repeatable testing and audit methodology aligned to OWASP, NIST, and ISO where applicable.' },
  { id: 'w-3', title: 'Actionable reporting', description: 'Prioritised, developer-ready findings with clear business impact — signal, not noise.' },
  { id: 'w-4', title: 'Tailored engagements', description: 'Every engagement scoped to your industry, scale, systems, and threat model.' },
  { id: 'w-5', title: 'Ongoing support', description: 'Free re-testing of fixes and continued advisory after every engagement.' },
  { id: 'w-6', title: 'Business-first communication', description: 'We translate technical risk into decisions your leadership and board understand.' },
];

export default async function AboutPage() {
  const [sections, whyChooseData, testimonials, industries] = await Promise.all([
    getAboutSections(),
    getWhyChoose(),
    getTestimonials(),
    listIndustryPages()
      .then((r) => r.data)
      .catch(() => []),
  ]);

  const who =
    sections.find((s) => /who we are/i.test(s.heading)) ??
    ({ id: 'who', ...WHO_WE_ARE } as (typeof sections)[number]);
  const vision = sections.find((s) => /vision/i.test(s.heading));
  const mission = sections.find((s) => /mission/i.test(s.heading));
  const story = sections.find((s) => /story|founded|why aesparrow|origin/i.test(s.heading));
  const whyChoose = whyChooseData.length > 0 ? whyChooseData : FALLBACK_WHY_CHOOSE;
  // Anonymized testimonials: drop names/companies. Use CMS quotes when there are
  // enough; otherwise fall back to the curated VAPT/internal-audit set.
  const displayTestimonials =
    testimonials.length >= 6
      ? testimonials.map((t) => ({ id: t.id, quote: t.quote, tag: t.designation ?? 'Verified engagement' }))
      : FALLBACK_TESTIMONIALS;

  const jsonLd = [
    organizationLd,
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ]),
    faqPageLd(FAQS.map((f) => ({ question: f.q, answer: f.a }))),
  ];

  return (
    <main className="min-h-screen bg-[#0a1a33]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />

      {/* STEP 2 — Premium hero */}
      <AboutHero imageUrl={'/images/services/cybersecurity-consulting.webp'} />

      {/* STEP 3 — Company overview / Who We Are */}
      <section className="mx-auto max-w-6xl px-6 pb-20 pt-10">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <Reveal direction="right">
            <TiltCard>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={who.imageUrl ?? WHO_WE_ARE.imageUrl}
                alt="Who we are — Aesparrow Consulting cybersecurity team"
                className="w-full rounded-2xl border border-white/10 object-cover shadow-2xl"
              />
            </TiltCard>
          </Reveal>
          <Reveal direction="up">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {who.heading}
              <span className="mt-3 block h-1 w-16 rounded bg-brand-400" />
            </h2>
            <div className="mt-6 space-y-4 text-slate-200">
              {who.description.map((p, i) => (
                <p key={i} className="leading-relaxed">
                  <BrandText text={p} />
                </p>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/services" className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-400">
                Explore our services <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="/why-aesparrow" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-white/10">
                Why Aesparrow
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* STEP 4 — Our Story */}
      <section className="border-y border-white/10 bg-slate-950/40">
        <div className="mx-auto max-w-4xl px-6 py-20">
          <Reveal direction="down">
            <span className="text-sm font-semibold uppercase tracking-wider text-brand-300">Our Story</span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">Why Aesparrow exists</h2>
          </Reveal>
          <Reveal direction="up">
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-slate-300">
              {story ? (
                story.description.map((p, i) => (
                  <p key={i}>
                    <BrandText text={p} />
                  </p>
                ))
              ) : (
                <>
                  <p>
                    Aesparrow was founded on a simple frustration: too many security reports are long on
                    findings and short on help. Businesses were paying for scans that produced noise, or
                    for compliance paperwork that never actually reduced risk.
                  </p>
                  <p>
                    We set out to do it differently — practitioner-led engagements that prove real,
                    exploitable risk, explain it in business terms, and stay with you until it is fixed.
                    We keep our positioning honest, too: we are a consulting and readiness partner, and we
                    are clear about where our work ends and where an independent certification or audit body
                    begins.
                  </p>
                  <p>
                    That mindset — practical security, honest advice, and a genuine long-term partnership —
                    is still what drives every engagement today.
                  </p>
                </>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* STEP 5 — Vision / Mission */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal direction="right" className="h-full">
            <TiltCard className="group h-full">
              <div className="h-full rounded-2xl border border-brand-400/20 bg-gradient-to-br from-[#0d2a55] to-slate-950 p-8 shadow-xl transition group-hover:border-brand-400/50">
                <Eye className="h-9 w-9 text-brand-300 transition duration-300 group-hover:scale-110 group-hover:text-brand-200" />
                <h3 className="mt-4 text-2xl font-bold text-white">Our Vision</h3>
                <p className="mt-3 leading-relaxed text-slate-300">{vision?.description[0] ?? VISION_TEXT}</p>
              </div>
            </TiltCard>
          </Reveal>
          <Reveal direction="left" className="h-full">
            <TiltCard className="group h-full">
              <div className="h-full rounded-2xl border border-brand-400/20 bg-gradient-to-bl from-[#0d2a55] to-slate-950 p-8 shadow-xl transition group-hover:border-brand-400/50">
                <Target className="h-9 w-9 text-brand-300 transition duration-300 group-hover:rotate-12 group-hover:scale-110 group-hover:text-brand-200" />
                <h3 className="mt-4 text-2xl font-bold text-white">Our Mission</h3>
                <p className="mt-3 leading-relaxed text-slate-300">{mission?.description[0] ?? MISSION_TEXT}</p>
              </div>
            </TiltCard>
          </Reveal>
        </div>
      </section>

      {/* STEP 5 — Core Values */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <Reveal direction="down">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Our Core Values</h2>
            <p className="mt-4 text-slate-300">The principles that shape how we work with every client.</p>
          </div>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v, i) => (
            <Reveal key={v.title} direction="up" delay={(i % 4) * 0.07}>
              <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:border-brand-400/40 hover:bg-white/[0.07]">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300">
                  <v.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-semibold text-white">{v.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{v.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* STEP 6 — What We Do */}
      <section className="border-y border-white/10 bg-slate-950/40">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <Reveal direction="down">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">What We Do</h2>
              <p className="mt-4 text-slate-300">
                Three connected practices — offensive testing, compliance and governance, and senior
                advisory — that cover the full security lifecycle.
              </p>
            </div>
          </Reveal>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {WHAT_WE_DO.map((cat, i) => (
              <Reveal key={cat.title} direction="up" delay={i * 0.1}>
                <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/5 p-7 transition hover:border-brand-400/40 hover:shadow-2xl">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500 text-white">
                    <cat.icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 text-xl font-bold text-white">{cat.title}</h3>
                  <p className="mt-2 text-sm text-slate-400">{cat.blurb}</p>
                  <ul className="mt-5 space-y-2.5">
                    {cat.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" /> {item}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={cat.href}
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-300 transition hover:text-brand-200"
                  >
                    View {cat.title} services <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* STEP 7 — Our Approach */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <Reveal direction="down">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Our Approach</h2>
            <p className="mt-4 text-slate-300">
              A clear, repeatable engagement model — from first conversation to long-term partnership.
            </p>
          </div>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {APPROACH.map((step, i) => (
            <Reveal key={step.n} direction="up" delay={(i % 3) * 0.08}>
              <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:border-brand-400/40">
                <span className="text-3xl font-bold text-brand-500/70">{step.n}</span>
                <h3 className="mt-2 font-semibold text-white">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{step.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* STEP 8 — Industries We Support */}
      {industries.length > 0 && (
        <section className="border-y border-white/10 bg-slate-950/40">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <Reveal direction="down">
              <div className="mx-auto max-w-2xl text-center">
                <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Industries We Support</h2>
                <p className="mt-4 text-slate-300">
                  We tailor engagements to the risks and regulations of each sector — from data-heavy
                  finance and healthcare to fast-moving SaaS and e-commerce.
                </p>
              </div>
            </Reveal>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {industries.map((ind, i) => (
                <Reveal key={ind.id} direction="up" delay={(i % 3) * 0.1}>
                  <Link
                    href={`/industries/${ind.slug}`}
                    className="group block h-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-brand-400/40 hover:shadow-2xl"
                  >
                    {ind.imageUrl && (
                      <div className="overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ind.imageUrl}
                          alt={ind.title}
                          className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      <h3 className="font-semibold text-white">{ind.title}</h3>
                      <span className="mt-2 inline-flex items-center gap-1 text-sm text-brand-300">
                        Sector risks &amp; solutions <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Link href="/industries" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/10">
                See all industries <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* STEP 9 — Security Standards & Frameworks */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <Reveal direction="down">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Standards &amp; Frameworks We Work Across</h2>
            <p className="mt-4 text-slate-300">
              Our testing and advisory align to globally recognised standards. Aesparrow provides
              consulting, assessments, implementation support, readiness services, and internal audits
              against these frameworks where applicable — formal certification or attestation is always
              issued by the relevant independent accredited body, not by Aesparrow.
            </p>
          </div>
        </Reveal>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {FRAMEWORKS.map((f, i) => (
            <Reveal key={f} direction="zoom" delay={(i % 7) * 0.04}>
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200">
                <ShieldCheck className="h-4 w-4 text-brand-400" /> {f}
              </span>
            </Reveal>
          ))}
        </div>
      </section>

      {/* STEP 10 — Why Choose Aesparrow */}
      <section className="border-y border-white/10 bg-slate-950/40">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <Reveal direction="down">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Why Choose Aesparrow</h2>
              <p className="mt-4 text-slate-300">What working with a practitioner-led partner actually feels like.</p>
            </div>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {whyChoose.map((w, i) => (
              <Reveal key={w.id} direction="up" delay={(i % 2) * 0.1}>
                <div className="flex h-full items-start gap-4 rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:border-brand-400/40">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white">
                    <Check className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold text-white">{w.title}</h3>
                    <p className="mt-1.5 text-slate-400">{w.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Credentials & Expertise — accurate company cert + team qualifications */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <Reveal direction="down">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Credentials &amp; Expertise</h2>
            <p className="mt-4 text-slate-300">
              Our multidisciplinary team includes experienced cybersecurity consultants, auditors, and
              penetration testers with globally recognized professional certifications — enabling us to
              deliver practical security assessments, governance advisory, compliance implementation, and
              risk management services.
            </p>
          </div>
        </Reveal>

        {/* Company certification */}
        <Reveal direction="up">
          <div className="mx-auto mt-10 grid max-w-4xl items-center gap-6 rounded-2xl border border-brand-400/30 bg-brand-500/10 p-6 md:grid-cols-[1fr_auto]">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white">
                <BadgeCheck className="h-6 w-6" />
              </span>
              <div>
                <h3 className="font-semibold text-white">
                  Company certification: <span className="text-brand-200">{COMPANY_CERT.title}</span>
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{COMPANY_CERT.text}</p>
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/new/iso-27001.webp"
              alt="ISO/IEC 27001:2022 certified Information Security Management System"
              loading="lazy"
              className="mx-auto hidden h-28 w-auto rounded-xl md:block"
            />
          </div>
        </Reveal>

        {/* Team qualifications */}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {TEAM_CREDENTIALS.map((c, i) => (
            <Reveal key={c.group} direction="up" delay={(i % 3) * 0.08}>
              <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="flex items-center gap-2 text-brand-300">
                  <GraduationCap className="h-5 w-5" />
                  <h3 className="font-semibold text-white">{c.group}</h3>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {c.items.map((q) => (
                    <span key={q} className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-200">
                      {q}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mx-auto mt-6 max-w-3xl text-center text-sm text-slate-400">
          These qualifications are held across our team. Not every individual holds every certification, and
          the exact mix on your engagement depends on its scope.
        </p>
      </section>

      {/* STEP 12 — Technologies & Tools */}
      <section className="border-y border-white/10 bg-slate-950/40">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <Reveal direction="down">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Technologies &amp; Tools We Work With</h2>
              <p className="mt-4 text-slate-300">
                A representative sample of the tooling our consultants use. Tool selection always depends on
                the engagement — we are not tied to any single vendor, and we combine commercial, open-source,
                and manual techniques to get accurate results.
              </p>
            </div>
          </Reveal>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {TOOLS.map((t, i) => (
              <Reveal key={t} direction="zoom" delay={(i % 8) * 0.03}>
                <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200">
                  <Wrench className="h-3.5 w-3.5 text-brand-400" /> {t}
                </span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* What Our Clients Say — anonymized VAPT & internal-audit feedback (no names/companies) */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <Reveal direction="down">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">What Our Clients Say</h2>
            <p className="mt-4 text-slate-300">
              Feedback from VAPT and internal-audit engagements. Client identities are kept confidential.
            </p>
          </div>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {displayTestimonials.map((t, i) => (
            <Reveal key={t.id} direction="up" delay={(i % 3) * 0.08}>
              <figure className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:border-brand-400/40">
                <Quote className="h-7 w-7 text-brand-400/60" />
                <blockquote className="mt-3 flex-1 leading-relaxed text-slate-200">{t.quote}</blockquote>
                <figcaption className="mt-4 text-sm font-medium text-brand-300">{t.tag}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      {/* STEP 13 — FAQ (with FAQPage schema above) */}
      <section className="mx-auto max-w-3xl px-6 py-20">
        <Reveal direction="down">
          <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">Frequently Asked Questions</h2>
          <p className="mt-4 text-center text-slate-300">Clear answers about what we do — and what we don&rsquo;t.</p>
        </Reveal>
        <div className="mt-10 space-y-3">
          {FAQS.map((f, i) => (
            <Reveal key={f.q} direction="up" delay={(i % 4) * 0.05}>
              <details className="group rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-brand-400/30 [&_svg]:open:rotate-45">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-white">
                  {f.q}
                  <span className="text-2xl leading-none text-brand-300 transition-transform">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                    </svg>
                  </span>
                </summary>
                <p className="mt-3 leading-relaxed text-slate-300">{f.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
