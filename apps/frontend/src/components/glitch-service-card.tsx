'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { HomeServiceCard } from '@/lib/site-content';

const SCRAMBLE = '!<>-_\\/[]{}=+*^?#________01ABCDEF$%&';
const BURST_MS = 700; // glitch is a short one-shot pass, then the image is clean

// Fallback imagery by service topic, so a CMS card with no image is never
// rendered as an empty black tile. Keyword-matched against the title.
const IMAGE_BY_KEYWORD: { match: RegExp; src: string }[] = [
  { match: /penetration|pentest|vapt|testing/i, src: '/images/home-services/testing.jpg' },
  { match: /advisory|consult|vciso|ciso/i, src: '/images/services/cybersecurity-consulting.webp' },
  { match: /managed|protection|monitor|soc|mdr/i, src: '/images/vapt/security.jpg' },
  { match: /incident|response|forensic/i, src: '/images/home-services/incident.jpg' },
  { match: /complian|governance|grc|audit|iso|soc\s?2/i, src: '/images/home-services/complience.jpg' },
  { match: /risk/i, src: '/images/home-services/risk.jpg' },
  { match: /cloud/i, src: '/images/vapt/cloud.webp' },
  { match: /code|devsecops|source/i, src: '/images/vapt/source.jpg' },
];
const DEFAULT_IMAGE = '/images/vapt/server.avif';

function resolveImage(svc: HomeServiceCard): string {
  if (svc.imageUrl) return svc.imageUrl;
  const hit = IMAGE_BY_KEYWORD.find((k) => k.match.test(svc.title));
  return hit?.src ?? DEFAULT_IMAGE;
}

/**
 * Cyber-security / "system-breach" glitch card for the home "What We Offer"
 * section. Hovering (or focusing) fires a single ~0.7s glitch BURST — the
 * image splits into red/cyan channel ghosts, glitch bands sweep, a green scan
 * bar decodes top-to-bottom and the title briefly scrambles — after which the
 * card settles back to the clean image. There is no permanent glitch and no
 * terminal-prompt text. Respects prefers-reduced-motion.
 */
export function GlitchServiceCard({ svc }: { svc: HomeServiceCard }) {
  const title = svc.title;
  const img = resolveImage(svc);
  const [display, setDisplay] = useState(title);
  const [glitching, setGlitching] = useState(false);
  const frame = useRef<number | null>(null);
  const burstTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const iteration = useRef(0);

  useEffect(() => setDisplay(title), [title]);

  const stopScramble = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }, []);

  const scramble = useCallback(() => {
    iteration.current = 0;
    stopScramble();
    const step = () => {
      const revealed = Math.floor(iteration.current);
      const next = title
        .split('')
        .map((ch, i) => {
          if (ch === ' ') return ' ';
          if (i < revealed) return ch;
          return SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)];
        })
        .join('');
      setDisplay(next);
      iteration.current += title.length / 14;
      if (revealed >= title.length) {
        setDisplay(title);
        stopScramble();
        return;
      }
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [title, stopScramble]);

  const burst = useCallback(() => {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Re-trigger cleanly if the user re-enters mid-burst.
    if (burstTimer.current) clearTimeout(burstTimer.current);
    setGlitching(true);
    if (!reduce) scramble();

    burstTimer.current = setTimeout(() => {
      setGlitching(false);
      stopScramble();
      setDisplay(title);
    }, BURST_MS);
  }, [scramble, stopScramble, title]);

  useEffect(
    () => () => {
      stopScramble();
      if (burstTimer.current) clearTimeout(burstTimer.current);
    },
    [stopScramble],
  );

  return (
    <div
      className={`cyber-card group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 transition-colors duration-300 hover:border-brand-400/60 hover:shadow-[0_0_35px_-8px_rgba(34,229,163,0.45)] ${
        glitching ? 'is-glitching' : ''
      }`}
      onMouseEnter={burst}
      onFocus={burst}
      tabIndex={0}
      aria-label={title}
    >
      {/* ——— Visual stage: image + glitch layers ——— */}
      <div className="relative h-52 overflow-hidden bg-black">
        {/* Base image (falls back to a topic image when the CMS card has none) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={img}
          alt={title}
          className="cyber-base absolute inset-0 h-full w-full object-cover"
        />
        {/* Red channel ghost */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={img}
          alt=""
          aria-hidden
          className="cyber-ghost cyber-ghost--r"
          style={{ filter: 'grayscale(1) brightness(1.15)', background: 'red' }}
        />
        {/* Cyan channel ghost */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={img}
          alt=""
          aria-hidden
          className="cyber-ghost cyber-ghost--c"
          style={{ filter: 'grayscale(1) brightness(1.15) sepia(1) hue-rotate(120deg) saturate(4)' }}
        />

        {/* Dark tint so the title reads clearly */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-slate-950/10" />

        {/* Glitch bands + scanlines + scan bar (only visible during the burst) */}
        <div className="cyber-bands" aria-hidden />
        <div className="cyber-scanlines" aria-hidden />
        <div className="cyber-scanbar" aria-hidden />

        {/* Corner targeting brackets */}
        <span className="cyber-bracket pointer-events-none absolute left-2 top-2 h-4 w-4 border-l-2 border-t-2 border-white/25 opacity-60" aria-hidden />
        <span className="cyber-bracket pointer-events-none absolute right-2 top-2 h-4 w-4 border-r-2 border-t-2 border-white/25 opacity-60" aria-hidden />
        <span className="cyber-bracket pointer-events-none absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-white/25 opacity-60" aria-hidden />
        <span className="cyber-bracket pointer-events-none absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-white/25 opacity-60" aria-hidden />

        {/* Small status pill */}
        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 font-mono text-[10px] tracking-wider">
          <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[#22e5a3] shadow-[0_0_6px_#22e5a3]" />
          <span className={glitching ? 'text-[#ff2d6f]' : 'text-[#22e5a3]'}>
            {glitching ? 'SCANNING' : 'SECURE'}
          </span>
        </div>

        {/* Title */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4">
          <h3 className="text-lg font-bold leading-tight text-white">{display}</h3>
        </div>
      </div>

      {/* ——— Body copy ——— */}
      <div className="p-5">
        <p className="text-sm leading-relaxed text-slate-300">{svc.description}</p>
      </div>
    </div>
  );
}
