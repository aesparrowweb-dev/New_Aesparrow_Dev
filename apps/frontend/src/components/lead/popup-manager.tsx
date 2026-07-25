'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ShieldCheck, Sparkles } from 'lucide-react';
import { Modal } from './modal';
import { WhatsAppButton, BookConsultationButton } from './cta';
import Link from 'next/link';
import { trackEvent } from '@/lib/lead';

type Which = null | 'exit' | 'scroll';
const SEEN_KEY = 'aes_popup_seen';

/**
 * Non-intrusive popup manager: shows an exit-intent popup when the pointer
 * leaves the top of the viewport, and a scroll-trigger popup at ~60% depth —
 * at most ONE per session (tracked in sessionStorage), never on /admin or
 * /contact. Both are dismissible and analytics-instrumented.
 */
export function PopupManager() {
  const pathname = usePathname();
  const [active, setActive] = useState<Which>(null);

  const suppressed =
    pathname?.startsWith('/admin') || pathname === '/contact';

  useEffect(() => {
    if (suppressed) return;
    if (sessionStorage.getItem(SEEN_KEY)) return;

    let done = false;
    const fire = (which: Which) => {
      if (done) return;
      done = true;
      sessionStorage.setItem(SEEN_KEY, '1');
      setActive(which);
    };

    const onMouseOut = (e: MouseEvent) => {
      if (e.clientY <= 0 && !e.relatedTarget) fire('exit');
    };
    const onScroll = () => {
      const h = document.documentElement;
      const pct = (h.scrollTop + window.innerHeight) / h.scrollHeight;
      if (pct >= 0.6) fire('scroll');
    };

    // Delay listeners so we never interrupt the first moments on a page.
    const t = setTimeout(() => {
      document.addEventListener('mouseout', onMouseOut);
      window.addEventListener('scroll', onScroll, { passive: true });
    }, 4000);

    return () => {
      clearTimeout(t);
      document.removeEventListener('mouseout', onMouseOut);
      window.removeEventListener('scroll', onScroll);
    };
  }, [suppressed, pathname]);

  const close = () => setActive(null);

  return (
    <>
      <Modal open={active === 'exit'} onClose={close} name="exit_intent" label="Before you leave" maxWidth="max-w-lg">
        <div className="px-6 pb-7 pt-9 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-500/15 ring-4 ring-brand-500/20">
            <Sparkles className="h-7 w-7 text-brand-300" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-white">Wait — before you leave!</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-300">
            Book a <span className="font-semibold text-white">free 30-minute cybersecurity consultation</span> with our
            experts. No obligation, no sales script — just a straight conversation about your risks.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <BookConsultationButton source="exit_intent" />
            <WhatsAppButton source="exit_intent" />
          </div>
          <button onClick={close} className="mt-5 text-sm font-medium text-slate-400 hover:text-white">
            Continue Browsing
          </button>
        </div>
      </Modal>

      <Modal open={active === 'scroll'} onClose={close} name="scroll_trigger" label="Need help choosing" maxWidth="max-w-lg">
        <div className="px-6 pb-7 pt-9 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 ring-4 ring-emerald-500/20">
            <ShieldCheck className="h-7 w-7 text-emerald-400" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-white">Need help choosing the right service?</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-300">
            Talk to our experts today — we&rsquo;ll point you to the right assessment for your stack, industry and
            compliance goals.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <WhatsAppButton source="scroll_trigger" />
            <Link
              href="/contact"
              onClick={() => trackEvent('cta_click', { source: 'scroll_trigger', action: 'contact' })}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
            >
              Contact Us
            </Link>
          </div>
          <button onClick={close} className="mt-5 text-sm font-medium text-slate-400 hover:text-white">
            Maybe later
          </button>
        </div>
      </Modal>
    </>
  );
}
