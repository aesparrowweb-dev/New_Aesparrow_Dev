'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/** Floating scroll-to-top button (legacy site parity). Appears after scrolling. */
export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      aria-label="Scroll to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-24 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-[#1d6ff2] text-white shadow-xl transition hover:bg-[#3b82f6]"
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
