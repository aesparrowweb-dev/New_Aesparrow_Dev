import { Linkedin, UserRound } from 'lucide-react';
import { Reveal } from '@/components/reveal';
import type { TeamMember } from '@/lib/site-content';

/** Placeholder roles shown when the CMS has no published team members yet. */
const PLACEHOLDERS: { role: string; note: string }[] = [
  { role: 'Security Leadership', note: 'vCISO & advisory' },
  { role: 'Offensive Security', note: 'VAPT & red team' },
  { role: 'GRC & Compliance', note: 'ISO 27001 · SOC 2 · audits' },
  { role: 'Cloud & AppSec', note: 'Cloud, API & code review' },
];

/**
 * Reusable, CMS-driven team section. Renders published team members from the
 * Admin Portal; when none exist yet it shows tasteful role placeholders instead
 * of fabricated people — no invented names, photos, or credentials.
 */
export function TeamGrid({ members }: { members: TeamMember[] }) {
  const hasMembers = members.length > 0;

  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <Reveal direction="down">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">The people behind the work</h2>
          <p className="mt-4 text-slate-300">
            Aesparrow is a team of hands-on practitioners — penetration testers, GRC and compliance
            consultants, and advisory leads — who do the work themselves rather than hand it to juniors.
          </p>
        </div>
      </Reveal>

      {hasMembers ? (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {members.map((m, i) => (
            <Reveal key={m.id} direction="up" delay={(i % 4) * 0.08}>
              <div className="group h-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-brand-400/40 hover:shadow-2xl">
                <div className="aspect-square overflow-hidden bg-slate-800">
                  {m.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.imageUrl}
                      alt={`${m.name} — ${m.role}`}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-600">
                      <UserRound className="h-16 w-16" />
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-white">{m.name}</h3>
                  <p className="text-sm text-brand-300">{m.role}</p>
                  {m.bio && <p className="mt-2 line-clamp-3 text-sm text-slate-400">{m.bio}</p>}
                  {m.linkedinUrl && (
                    <a
                      href={m.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${m.name} on LinkedIn`}
                      className="mt-3 inline-flex items-center gap-1.5 text-sm text-slate-400 transition hover:text-brand-300"
                    >
                      <Linkedin className="h-4 w-4" /> LinkedIn
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PLACEHOLDERS.map((p, i) => (
            <Reveal key={p.role} direction="up" delay={(i % 4) * 0.08}>
              <div className="flex h-full flex-col items-center rounded-2xl border border-dashed border-white/15 bg-white/5 p-6 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-500/15 text-brand-300">
                  <UserRound className="h-8 w-8" />
                </span>
                <h3 className="mt-4 font-semibold text-white">{p.role}</h3>
                <p className="mt-1 text-sm text-slate-400">{p.note}</p>
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
