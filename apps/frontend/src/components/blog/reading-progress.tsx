'use client';

import { useEffect, useState } from 'react';

/** Thin top progress bar that fills as the reader scrolls the article. */
export function ReadingProgress() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setPct(max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <div className="fixed inset-x-0 top-0 z-[60] h-1 bg-transparent print:hidden">
      <div className="h-full bg-gradient-to-r from-brand-400 to-brand-600 transition-[width] duration-100" style={{ width: `${pct}%` }} />
    </div>
  );
}
