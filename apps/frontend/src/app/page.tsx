import Link from 'next/link';
import {
  ArrowRight,
  Check,
  FolderCheck,
  Building2,
  Bug,
  ThumbsUp,
  Globe,
  Users,
  Laptop,
  Award,
  type LucideIcon,
} from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { Reveal } from '@/components/reveal';
import { AnimatedNumber } from '@/components/animated-number';
import { GlitchServiceCard } from '@/components/glitch-service-card';
import { FrameworksStrip } from '@/components/frameworks-strip';
import { SiteFooter } from '@/components/site-footer';
import { getBanner } from '@/lib/cms';
import { listBlogs, type Blog } from '@/lib/blog';
import {
  getHomeServices,
  getProjectStats,
  getWhyChoose,
  getOfferings,
  getTestimonials,
  getClients,
  getVaptServices,
  getAboutSections,
  type HomeServiceCard,
} from '@/lib/site-content';

export const revalidate = 120;

// Full legacy card set as fallback so the section renders complete even when
// the CMS is unreachable (mirrors prisma/seed.ts).
const FALLBACK_SERVICES: HomeServiceCard[] = [
  { id: 'fs-1', title: 'Cybersecurity Consulting', description: 'Board-level advisory and virtual CISO leadership that turns security from a cost centre into a competitive edge — with architecture reviews and resilience planning built around how your business actually runs.', imageUrl: '/images/services/cybersecurity-consulting.webp', glitchImgUrl: '/images/home-services/glitch-1.jpg' },
  { id: 'fs-2', title: 'VAPT & Security Testing', description: 'Attacker-minded penetration testing across web, mobile, network, API, and cloud. We show you what a real adversary would find — and exactly how to close it, ranked by business impact.', imageUrl: '/images/home-services/testing.jpg', glitchImgUrl: '/images/home-services/glitch-2.jpg' },
  { id: 'fs-3', title: 'Governance, Risk & Compliance', description: 'ISO 27001, SOC 2, and PCI DSS readiness without the box-ticking. We build controls your teams will actually follow and get you audit-ready faster.', imageUrl: '/images/home-services/complience.jpg', glitchImgUrl: '/images/home-services/glitch-3.jpg' },
  { id: 'fs-4', title: 'Risk Assessment', description: 'A clear-eyed view of the threats that matter to you — quantified, prioritised, and mapped to the decisions your leadership needs to make.', imageUrl: '/images/home-services/risk.jpg', glitchImgUrl: '/images/home-services/glitch-4.jpg' },
  { id: 'fs-5', title: 'Incident Response', description: 'When something goes wrong, minutes matter. We contain the breach, preserve the evidence, and get you back to business — then help make sure it never happens the same way twice.', imageUrl: '/images/home-services/incident.jpg', glitchImgUrl: '/images/home-services/glitch-5.jpg' },
  { id: 'fs-6', title: 'Specialised Security Services', description: 'Secure code review, DevSecOps enablement, red teaming, and security awareness training — the deeper work that hardens engineering culture, not just the perimeter.', imageUrl: '/images/services/other.jpg', glitchImgUrl: '/images/home-services/glitch-6.jpg' },
];

// Map a stat's `icon` name (from the CMS) to a lucide icon, with sensible
// fallbacks by position when no name is set.
const STAT_ICON_MAP: Record<string, LucideIcon> = {
  globe: Globe,
  users: Users,
  laptop: Laptop,
  award: Award,
  projects: FolderCheck,
  clients: Building2,
  bug: Bug,
  thumbsup: ThumbsUp,
};
const STAT_ICON_FALLBACK = [Globe, Users, Laptop, Award];

// Shown when the CMS is unreachable so the section always renders (matches seed).
const FALLBACK_STATS = [
  { id: 'st-1', label: 'Global Clients', value: 150, suffix: '+', icon: 'globe' },
  { id: 'st-2', label: 'Team Members', value: 50, suffix: '+', icon: 'users' },
  { id: 'st-3', label: 'Projects Delivered', value: 200, suffix: '+', icon: 'laptop' },
  { id: 'st-4', label: 'Awards Won', value: 10, suffix: '', icon: 'award' },
];

// Legacy VAPT slider cards (verbatim from aesparrow.com) — fallback when the CMS is unreachable.
const FALLBACK_VAPT = [
  { id: 'v-1', title: 'Web Application Security Testing', description: 'Identifies vulnerabilities in web applications, such as injection flaws, broken authentication, and cross-site scripting (XSS), based on OWASP Top 10. Ensures secure development and deployment of your web platforms.', imageUrl: '/images/vapt/web.webp', imageAltText: 'Web application security testing' },
  { id: 'v-2', title: 'Mobile Application Security Testing', description: 'Tests Android and iOS apps for issues like insecure storage, poor encryption, and improper platform usage. Helps secure sensitive user data and maintain app integrity across devices.', imageUrl: '/images/vapt/mobile.jpg', imageAltText: 'Mobile application security testing' },
  { id: 'v-3', title: 'Network Security Testing', description: 'Assesses internal and external networks to uncover misconfigurations, open ports, and weak protocols. Simulates real-world attacks to evaluate how secure your network really is.', imageUrl: '/images/vapt/security.jpg', imageAltText: 'Network security testing' },
  { id: 'v-4', title: 'Server & Infrastructure Testing', description: 'Focuses on identifying weaknesses in servers, databases, firewalls, and routers. Helps harden critical infrastructure against unauthorized access and potential breaches.', imageUrl: '/images/vapt/server.avif', imageAltText: 'Server and infrastructure testing' },
  { id: 'v-5', title: 'Cloud Security Assessment', description: 'Evaluates your cloud environment (AWS, Azure, GCP) for configuration issues, identity/access flaws, and exposure. Ensures security posture aligns with cloud best practices and compliance standards.', imageUrl: '/images/vapt/cloud.webp', imageAltText: 'Cloud security assessment' },
  { id: 'v-6', title: 'API Security Testing', description: 'Tests REST, GraphQL, and SOAP APIs against the OWASP API Top 10 — broken authorization, excessive data exposure, and injection. Keeps the interfaces that power your apps safe.', imageUrl: '/images/vapt/api.jpg', imageAltText: 'API security testing' },
  { id: 'v-7', title: 'Source Code Review', description: 'Manual, security-focused review of your codebase augmented with static analysis. Catches logic flaws, hardcoded secrets, and insecure patterns before they reach production.', imageUrl: '/images/vapt/source.jpg', imageAltText: 'Secure source code review' },
  { id: 'v-8', title: 'Red Team Assessment', description: 'Goal-based adversary simulation across people, process, and technology. Tests how well your defences detect and respond to a determined real-world attacker.', imageUrl: '/images/vapt/red.jpg', imageAltText: 'Red team assessment' },
  { id: 'v-9', title: 'Wireless Security Testing', description: 'Audits Wi-Fi networks for rogue access points, weak encryption, and poor segmentation. Stops attackers from using your airwaves as a way into the corporate network.', imageUrl: '/images/vapt/wireless.jpg', imageAltText: 'Wireless network security testing' },
  { id: 'v-10', title: 'IoT Security Testing', description: 'Examines smart devices, firmware, and their communication channels for exploitable flaws. Secures the fast-growing connected edge of your environment.', imageUrl: '/images/vapt/iot.jpg', imageAltText: 'IoT device security testing' },
];

/** Renders a paragraph with every occurrence of the company name bolded (legacy styling). */
function BrandText({ text }: { text: string }) {
  const BRAND = 'AESPARROW CONSULTING PVT LTD';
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

export default async function HomePage() {
  const [hero, services, stats, whyChoose, offerings, testimonials, clients, vaptServices, aboutSections, latestBlogs] =
    await Promise.all([
      getBanner('home_hero'),
      getHomeServices(),
      getProjectStats(),
      getWhyChoose(),
      getOfferings(),
      getTestimonials(),
      getClients(),
      getVaptServices(),
      getAboutSections(),
      listBlogs(1, 3).then((r) => r.data).catch(() => [] as Blog[]),
    ]);

  const serviceCards = services.length >= 3 ? services : FALLBACK_SERVICES;
  const about = aboutSections[0] ?? null;
  const heroEyebrow = hero?.subtitle ?? 'Cybersecurity Consulting · VAPT · GRC';
  const heroTitle = hero?.title ?? 'Security your customers trust and your board can measure.';
  const heroBody =
    hero?.description ??
    'Aesparrow is a cybersecurity consulting firm that thinks like an attacker and reports like an advisor. We uncover the weaknesses that put your business at risk — across applications, cloud, and networks — and give your team a clear, prioritised path to fix them. No jargon, no scare tactics; just practitioners who have done the work.';

  return (
    <main className="min-h-screen bg-[#0a1a33]">
      <SiteHeader />

      {/* ——— Hero: legacy full-width background video ——— */}
      <section className="relative overflow-hidden">
        {/* Text-free hero background image (replaces the legacy video that had
            baked-in on-screen text). Swap in a new text-free video here anytime. */}
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-45"
          style={{ backgroundImage: "url('/images/home/hands.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/40 to-[#0a1a33]" />
        <div className="relative mx-auto max-w-6xl px-6 pb-28 pt-24 text-center">
          <Reveal direction="down">
            <p className="mb-4 inline-block rounded-full border border-brand-400/30 bg-brand-500/10 px-4 py-1 text-sm text-brand-200">
              {heroEyebrow}
            </p>
            <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold leading-tight tracking-tight text-white sm:text-6xl">
              {heroTitle}
            </h1>
          </Reveal>
          <Reveal direction="up" delay={0.15}>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-200">{heroBody}</p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-7 py-3.5 font-semibold text-white shadow-lg transition hover:bg-brand-400"
              >
                Book a free consultation <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/services"
                className="rounded-full border border-white/25 px-7 py-3.5 font-semibold text-slate-100 transition hover:bg-white/10"
              >
                Explore services
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ——— About Us: legacy section on a distinct ab.jpg background ——— */}
      {about && (
        <section
          className="relative bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/images/about/ab.jpg')" }}
        >
          <div className="absolute inset-0 bg-slate-950/85" />
          <div className="relative mx-auto max-w-6xl px-6 py-20">
            <div className="grid items-stretch gap-10 md:grid-cols-2">
              {about.imageUrl && (
                <Reveal direction="right" className="h-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={about.imageUrl}
                    alt="About Aesparrow"
                    className="h-full min-h-[380px] w-full rounded-2xl border border-white/10 object-cover shadow-2xl"
                  />
                </Reveal>
              )}
              <Reveal direction="up" className={about.imageUrl ? '' : 'md:col-span-2'}>
                <div className="flex h-full flex-col justify-center">
                  <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    About Us
                    <span className="mt-3 block h-1 w-16 rounded bg-brand-400" />
                  </h2>
                  <div className="mt-6 space-y-4 text-slate-200">
                    {about.description.map((p, i) => (
                      <p key={i}>
                        {i === 0 && p.startsWith('is ') && (
                          <span className="font-semibold text-brand-300">AESPARROW CONSULTING PVT LTD </span>
                        )}
                        <BrandText text={p} />
                      </p>
                    ))}
                  </div>
                  <Link
                    href="/about"
                    className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-brand-500 px-6 py-3 font-semibold text-white transition hover:bg-brand-400"
                  >
                    Read More <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {/* ——— Our Services: legacy glitch-hover cards with overlay titles ——— */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <Reveal direction="down">
          <p className="text-center text-sm font-medium uppercase tracking-wider text-brand-300">Our Services</p>
          <h2 className="mt-2 text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">
            What We Offer
          </h2>
        </Reveal>
        <p className="mt-3 text-center font-mono text-xs tracking-widest text-brand-300/70">
          <span className="cyber-caret">// hover a node to run a live security scan</span>
        </p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {serviceCards.map((svc, i) => (
            <Reveal key={svc.id ?? svc.title} direction="up" delay={(i % 3) * 0.1}>
              <GlitchServiceCard svc={svc} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ——— Trusted companies: legacy logo strip ——— */}
      {clients.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pb-20 text-center">
          <Reveal direction="down">
            <h2 className="text-3xl font-bold tracking-tight text-white">
              Trusted Over <span className="text-brand-300">100+</span> Companies in the World
            </h2>
          </Reveal>
          <div className="mt-12 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {clients.map((c, i) => {
              const tile = (
                <div className="flex h-28 items-center justify-center rounded-2xl border border-white/10 bg-white/95 p-6 shadow-lg transition duration-300 hover:-translate-y-1.5 hover:border-brand-400/40 hover:shadow-xl hover:shadow-brand-500/20">
                  {c.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={c.logoUrl}
                      alt={c.name}
                      className="max-h-16 w-auto max-w-[85%] object-contain transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <span className="text-xl font-semibold text-slate-700">{c.name}</span>
                  )}
                </div>
              );
              return (
                <Reveal key={c.id} direction="up" delay={(i % 4) * 0.1}>
                  {c.websiteUrl ? (
                    <a href={c.websiteUrl} target="_blank" rel="noopener noreferrer" className="group block">
                      {tile}
                    </a>
                  ) : (
                    <div className="group">{tile}</div>
                  )}
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      {/* ——— What We Offer: legacy split section (aes.jpg + offerings) ——— */}
      <section className="border-y border-white/10 bg-[#0b1e36]">
        <div className="grid lg:grid-cols-2">
          {/* Left: hero image with overlay quote — legacy parity */}
          <Reveal direction="right" className="relative min-h-[320px] lg:min-h-full">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: "url('/images/home/aes.jpg')" }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-8 lg:p-12">
              <h3 className="max-w-md text-xl font-bold text-white">
                We Guard What You Build – Security That Never Sleeps.
              </h3>
              <Link
                href="/services/cybersecurity-consulting-services"
                className="mt-3 inline-flex items-center gap-2 font-semibold text-brand-300 transition hover:text-brand-200"
              >
                VIEW CASES <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          {/* Right: offerings list */}
          <div className="px-6 py-16 lg:px-12">
            <Reveal direction="up">
              <p className="text-sm font-medium uppercase tracking-wider text-brand-300">What We Offer</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
                Innovate Tech Sync: Securing Tomorrow, Today.
              </h2>
              <p className="mt-4 text-slate-300">
                Great security shouldn&apos;t slow you down. We work alongside your engineers and
                leaders to find the gaps that matter, fix them at the root, and build the habits that
                keep them closed — mapped to OWASP, NIST, and ISO 27001 so the results hold up to any
                auditor or customer questionnaire.
              </p>
            </Reveal>
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {(offerings.length > 0
                ? offerings
                : [
                    { id: 'o-1', title: 'Penetration Testing', description: 'See your systems the way an attacker does — and fix what matters first.', icon: null },
                    { id: 'o-2', title: 'Compliance & Audit', description: 'ISO 27001, SOC 2, and PCI DSS readiness, minus the busywork.', icon: null },
                    { id: 'o-3', title: 'Managed Security', description: 'Round-the-clock monitoring and a response team on standby.', icon: null },
                    { id: 'o-4', title: 'Cloud Security', description: 'Harden AWS, Azure, and GCP against misconfiguration and exposure.', icon: null },
                  ]
              ).map((o, i) => (
                <Reveal key={o.id} direction="up" delay={(i % 2) * 0.1}>
                  <div className="flex gap-3">
                    <Check className="mt-1 h-5 w-5 shrink-0 text-brand-400" />
                    <div>
                      <h3 className="font-semibold text-white">{o.title}</h3>
                      <p className="mt-1 text-sm text-slate-400">{o.description}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ——— VAPT & Security Testing Services: legacy slider — dark cards with
              dimmed background image, orange title, and full description ——— */}
      <section className="py-20">
        <Reveal direction="down">
          <h2 className="text-center text-4xl font-bold tracking-tight text-white sm:text-5xl">
            VAPT &amp; Security Testing Services
          </h2>
        </Reveal>
        <div className="mt-10 flex snap-x gap-6 overflow-x-auto px-6 pb-6 [scrollbar-width:thin]">
          {(vaptServices.length > 0 ? vaptServices : FALLBACK_VAPT).map((v, i) => (
            <Link
              key={v.id}
              href="/services/vapt-services"
              className="vapt-card group relative flex h-[21rem] w-80 shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-white/10 bg-slate-900/50 transition duration-300 hover:-translate-y-1 hover:border-orange-400/50 hover:shadow-[0_0_30px_-8px_rgba(251,146,60,0.5)]"
            >
              {v.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={v.imageUrl}
                  alt={v.imageAltText ?? v.title}
                  className="absolute inset-0 h-full w-full object-cover opacity-25 transition duration-500 group-hover:scale-110 group-hover:opacity-40"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/35" />
              {/* animated cyber scan line along the top edge */}
              <span className="vapt-scan pointer-events-none absolute inset-x-0 top-0 h-0.5" aria-hidden />
              <div className="relative flex h-full flex-col p-6">
                <span className="font-mono text-xs tracking-widest text-orange-400/70">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 text-xl font-bold leading-snug text-orange-400">{v.title}</h3>
                <span className="mt-2 block h-0.5 w-10 rounded-full bg-orange-400/70 transition-all duration-300 group-hover:w-24" />
                <p className="mt-4 text-sm leading-relaxed text-slate-200">{v.description}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-orange-400 opacity-0 transition-all duration-300 group-hover:opacity-100">
                  Explore service
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ——— Our Achievements: legacy counters on bm1.jpg background ——— */}
      {(stats.length > 0 ? stats : FALLBACK_STATS).length > 0 && (
        <section
          className="relative bg-cover bg-center"
          style={{ backgroundImage: "url('/images/home/bm1.jpg')" }}
        >
          <div className="absolute inset-0 bg-slate-950/85" />
          <div className="relative mx-auto max-w-6xl px-6 py-20">
            <Reveal direction="down">
              <h2 className="text-center text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
                Our <span className="text-brand-300">Achievements</span>
              </h2>
            </Reveal>
            <div className="mt-14 grid grid-cols-2 gap-10 md:grid-cols-4">
              {(stats.length > 0 ? stats : FALLBACK_STATS).map((s, i) => {
                const Icon =
                  (s.icon && STAT_ICON_MAP[s.icon]) ||
                  STAT_ICON_FALLBACK[i % STAT_ICON_FALLBACK.length];
                return (
                  <Reveal key={s.id} direction="up" delay={i * 0.1}>
                    <div className="text-center">
                      <Icon className="mx-auto h-11 w-11 text-brand-400" strokeWidth={1.75} />
                      <p className="mt-5 text-4xl font-bold text-white sm:text-5xl">
                        <AnimatedNumber value={s.value} suffix={s.suffix} />
                      </p>
                      <p className="mt-2 text-sm text-slate-300">{s.label}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ——— Why choose: on the bm2 background with animated cards ——— */}
      {whyChoose.length > 0 && (
        <section
          className="relative bg-cover bg-center bg-fixed"
          style={{ backgroundImage: "url('/images/home/bm2.jpg')" }}
        >
          <div className="absolute inset-0 bg-slate-950/88" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-brand-950/40 via-transparent to-brand-950/40" />
          <div className="relative mx-auto max-w-6xl px-6 py-24">
            <Reveal direction="down">
              <p className="text-center text-sm font-medium uppercase tracking-[0.2em] text-brand-300">
                Our strengths
              </p>
              <h2 className="mt-3 text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Why Choose Aesparrow
              </h2>
              <span className="mx-auto mt-4 block h-1 w-16 rounded bg-brand-400" />
            </Reveal>
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {whyChoose.map((w, i) => (
                <Reveal key={w.id} direction="up" delay={(i % 3) * 0.12}>
                  <div className="group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur transition duration-300 hover:-translate-y-1.5 hover:border-brand-400/50 hover:bg-white/[0.07] hover:shadow-2xl hover:shadow-brand-900/40">
                    <span className="pointer-events-none absolute -right-4 -top-5 text-7xl font-bold text-white/[0.06] transition duration-300 group-hover:text-brand-400/15">
                      0{i + 1}
                    </span>
                    <span className="relative flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-900/40 transition duration-300 group-hover:scale-110">
                      <Check className="h-7 w-7" />
                    </span>
                    <h3 className="relative mt-5 text-lg font-semibold text-white">{w.title}</h3>
                    <p className="relative mt-2 text-sm leading-relaxed text-slate-300">{w.description}</p>
                    <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-brand-400 to-brand-600 transition-transform duration-300 group-hover:scale-x-100" />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ——— What Our Clients Say: legacy testimonials on mybg.webp ——— */}
      {testimonials.length > 0 && (
        <section
          className="relative bg-cover bg-center bg-fixed"
          style={{ backgroundImage: "url('/images/home/mybg.webp')" }}
        >
          <div className="absolute inset-0 bg-slate-950/85" />
          <div className="relative mx-auto max-w-6xl px-6 py-20">
            <Reveal direction="down">
              <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">
                What Our Clients Say
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-center text-slate-300">
                Security and engineering leaders on what it&rsquo;s like to work with us — and the
                risks we helped them retire.
              </p>
            </Reveal>
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t, i) => (
                <Reveal key={t.id} direction="up" delay={(i % 3) * 0.1}>
                  <figure className="h-full rounded-2xl border border-white/10 bg-slate-950/60 p-6 text-center backdrop-blur">
                    {t.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={t.imageUrl}
                        alt={t.name}
                        className="mx-auto h-16 w-16 rounded-full border border-white/10 object-cover"
                      />
                    )}
                    <blockquote className="mt-4 text-slate-200">&ldquo;{t.quote}&rdquo;</blockquote>
                    <figcaption className="mt-4 text-sm text-slate-400">
                      <span className="font-medium text-slate-200">{t.name}</span>
                      {t.designation && <span> · {t.designation}</span>}
                      {t.company && <span> · {t.company}</span>}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ——— Latest Security News & Updates: legacy blog strip ——— */}
      {latestBlogs.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-20">
          <Reveal direction="down">
            <h2 className="text-center text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Latest Security News &amp; Updates
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {latestBlogs.map((b, i) => (
              <Reveal key={b.id} direction="up" delay={(i % 3) * 0.1}>
                <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-brand-400/40 hover:shadow-2xl">
                  {b.imageUrl && (
                    <div className="overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={b.imageUrl}
                        alt={b.title}
                        className="h-44 w-full object-cover transition duration-500 hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-lg font-semibold text-white">{b.title}</h3>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-400">{b.description}</p>
                    <Link
                      href={`/blogs/${b.slug}`}
                      className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-300 transition hover:text-brand-200"
                    >
                      Read more <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <FrameworksStrip />

      <SiteFooter />
    </main>
  );
}
