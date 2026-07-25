import { ShieldCheck } from 'lucide-react';
import { Reveal } from '@/components/reveal';

const FRAMEWORKS = [
  'OWASP Top 10',
  'OWASP API Top 10',
  'OWASP LLM Top 10',
  'OWASP ASVS',
  'NIST SP 800-115',
  'NIST AI RMF',
  'CIS Benchmarks',
  'MITRE ATT&CK',
  'ISO 27001',
  'ISO 27701',
  'ISO 42001',
  'SOC 2',
  'PCI DSS',
  'HIPAA',
  'GDPR',
  'DPDP',
];

/**
 * "Standards & frameworks we work to" trust strip (CyberSigma-style) — a compact
 * band of credibility chips that signals technical/compliance authority before
 * asking the visitor to convert. Pure server component, no images required.
 */
export function FrameworksStrip() {
  return (
    <section className="border-y border-white/10 bg-[#0b1e36]">
      <div className="mx-auto max-w-6xl px-6 py-14 text-center">
        <Reveal direction="down">
          <p className="inline-flex items-center gap-2 text-sm font-medium uppercase tracking-wider text-brand-300">
            <ShieldCheck className="h-4 w-4" /> Standards &amp; frameworks we work to
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Every engagement maps to the standards your auditors and customers expect
          </h2>
        </Reveal>
        <Reveal direction="up" delay={0.1}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {FRAMEWORKS.map((f) => (
              <span
                key={f}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-brand-400/40 hover:bg-brand-500/10 hover:text-white"
              >
                {f}
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
