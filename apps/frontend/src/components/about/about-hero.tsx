import Link from 'next/link';
import { ShieldCheck, ArrowUpRight, MessageCircle, Phone } from 'lucide-react';
import { Reveal } from '@/components/reveal';
import { whatsappUrl, telUrl } from '@/lib/lead';
import { FloatingCyber } from '@/components/decor/floating-cyber';

export interface AboutHeroProps {
  eyebrow?: string;
  title?: string;
  highlight?: string;
  subtitle?: string;
  imageUrl?: string;
  imageAlt?: string;
  /** Honest trust chips — methodologies/frameworks/expertise, never unsupported credentials. */
  trustChips?: string[];
}

const DEFAULTS: Required<Omit<AboutHeroProps, 'imageUrl'>> & { imageUrl: string } = {
  eyebrow: 'About Aesparrow',
  title: 'A practitioner-led cybersecurity consulting partner for',
  highlight: 'security you can prove.',
  subtitle:
    'Aesparrow helps organisations find and fix real risk — through hands-on VAPT, pragmatic GRC and compliance advisory, virtual CISO leadership, and internal audit. We translate technical findings into decisions your business and board can act on.',
  imageUrl: '/images/about/ab.jpg',
  imageAlt: 'Aesparrow cybersecurity consulting team at work',
  trustChips: [
    'OWASP-based testing',
    'NIST & CIS aligned',
    'ISO 27001 / SOC 2 readiness',
    'VAPT · GRC · vCISO',
  ],
};

/**
 * Premium About hero: enterprise headline, human subheading, professional image,
 * three real CTAs (Talk to an Expert, Free Assessment, WhatsApp) and honest trust
 * chips (methodologies/expertise — never unsupported certifications or affiliations).
 * Fully prop-driven so the CMS can override every field.
 */
export function AboutHero(props: AboutHeroProps) {
  const c = { ...DEFAULTS, ...Object.fromEntries(Object.entries(props).filter(([, v]) => v != null)) } as typeof DEFAULTS;

  return (
    <section className="relative overflow-hidden bg-[#0a1a33]">
      {/* subtle grid + glow, consistent with the rest of the site */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #1256d4 1px, transparent 1px), linear-gradient(to bottom, #1256d4 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
        aria-hidden
      />
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" aria-hidden />
      <span className="banner-accent pointer-events-none absolute inset-x-0 top-0 h-0.5" aria-hidden />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 py-14 md:grid-cols-2 md:py-16">
        <div>
          <Reveal direction="up">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand-200">
              <ShieldCheck className="h-4 w-4" /> {c.eyebrow}
            </span>
          </Reveal>
          <Reveal direction="up" delay={0.05}>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              {c.title} <span className="text-brand-300">{c.highlight}</span>
            </h1>
          </Reveal>
          <Reveal direction="up" delay={0.1}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">{c.subtitle}</p>
          </Reveal>

          <Reveal direction="up" delay={0.15}>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 font-semibold text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-400"
              >
                Talk to an Expert <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/free-assessment"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 font-semibold text-slate-100 transition hover:bg-white/10"
              >
                Request Free Assessment
              </Link>
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-6 py-3 font-semibold text-emerald-200 transition hover:bg-emerald-500/20"
              >
                <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
              </a>
            </div>
          </Reveal>

          <Reveal direction="up" delay={0.2}>
            <div className="mt-8 flex flex-wrap gap-2">
              {c.trustChips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300"
                >
                  {chip}
                </span>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal direction="left" delay={0.1}>
          <div className="relative">
            <div className="absolute -inset-3 rounded-3xl bg-gradient-to-tr from-brand-500/20 to-transparent blur-2xl" aria-hidden />
            <FloatingCyber className="absolute -right-16 -top-20 hidden h-56 w-56 opacity-70 lg:block" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={c.imageUrl}
              alt={c.imageAlt}
              className="relative w-full rounded-3xl border border-white/10 object-cover shadow-2xl"
            />
            <a
              href={telUrl}
              className="absolute -bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0a1a33] shadow-xl"
            >
              <Phone className="h-4 w-4 text-brand-600" /> Speak with a consultant
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
