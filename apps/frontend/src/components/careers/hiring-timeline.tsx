import { Send, FileSearch, Terminal, Users, MessageCircle, BadgeCheck, Rocket, type LucideIcon } from 'lucide-react';
import { HIRING_PROCESS } from '@/lib/careers-content';
import { Reveal } from '@/components/reveal';

const ICONS: Record<string, LucideIcon> = {
  send: Send, 'file-search': FileSearch, terminal: Terminal, users: Users,
  'message-circle': MessageCircle, 'badge-check': BadgeCheck, rocket: Rocket,
};

/** Reusable 7-step hiring process timeline (careers landing + job detail). */
export function HiringTimeline() {
  return (
    <div className="relative mt-10">
      <div className="absolute left-5 top-0 hidden h-full w-px bg-white/10 sm:block" aria-hidden />
      <ol className="space-y-5">
        {HIRING_PROCESS.map((s, i) => {
          const Icon = ICONS[s.icon] ?? Send;
          return (
            <Reveal key={s.step} direction="up" delay={(i % 4) * 0.08}>
              <li className="flex gap-4">
                <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-300">Step {i + 1}</p>
                  <h3 className="mt-0.5 font-semibold text-white">{s.step}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">{s.body}</p>
                </div>
              </li>
            </Reveal>
          );
        })}
      </ol>
    </div>
  );
}
