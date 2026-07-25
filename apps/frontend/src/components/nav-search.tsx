'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import type { FallbackService } from '@/lib/services-fallback';

interface Entry {
  title: string;
  url: string;
  group: string;
}

const STATIC_PAGES: Entry[] = [
  { title: 'Home', url: '/', group: 'Pages' },
  { title: 'About Us', url: '/about', group: 'Pages' },
  { title: 'Our Services', url: '/services', group: 'Pages' },
  { title: 'Industries', url: '/industries', group: 'Pages' },
  { title: 'Blogs & Insights', url: '/blogs', group: 'Pages' },
  { title: 'Case Studies', url: '/case-studies', group: 'Pages' },
  { title: 'FAQs', url: '/faqs', group: 'Pages' },
  { title: 'Company Profile', url: '/company-profile', group: 'Pages' },
  { title: 'News & Events', url: '/news', group: 'Pages' },
  { title: 'Careers', url: '/career', group: 'Pages' },
  { title: 'Contact Us', url: '/contact', group: 'Pages' },
  { title: 'Privacy Policy', url: '/privacy-policy', group: 'Pages' },
];

/** Header search (legacy parity): finds pages, services, and sub-services. */
export function NavSearch({ services }: { services: FallbackService[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const entries = useMemo<Entry[]>(() => {
    const svcEntries = services.flatMap((svc) => [
      { title: svc.fullTitle ?? svc.title, url: `/services/${svc.slug}`, group: 'Services' },
      ...svc.subs.map((sub) => ({
        title: sub.title,
        url: `/services/${svc.slug}/${sub.slug}`,
        group: svc.title,
      })),
    ]);
    return [...STATIC_PAGES, ...svcEntries];
  }, [services]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return entries.filter((e) => e.title.toLowerCase().includes(q)).slice(0, 8);
  }, [entries, query]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Close on outside click / Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const go = (url: string) => {
    setOpen(false);
    setQuery('');
    router.push(url);
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={open ? 'Close search' : 'Search'}
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 w-10 items-center justify-center rounded-full text-slate-200 transition hover:bg-white/10 hover:text-white"
      >
        {open ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-3 w-[min(340px,85vw)] rounded-xl border border-white/10 bg-slate-900/98 p-3 shadow-2xl backdrop-blur">
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && results[0]) go(results[0].url);
            }}
            placeholder="Search services, pages…"
            className="w-full rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-400 focus:outline-none"
          />
          {query.trim() && (
            <ul className="mt-2 max-h-80 overflow-y-auto">
              {results.length === 0 ? (
                <li className="px-3 py-2.5 text-sm text-slate-500">No results found.</li>
              ) : (
                results.map((r) => (
                  <li key={r.url + r.title}>
                    <button
                      type="button"
                      onClick={() => go(r.url)}
                      className="block w-full rounded-lg px-3 py-2 text-left transition hover:bg-white/10"
                    >
                      <span className="block text-sm text-slate-100">{r.title}</span>
                      <span className="block text-xs text-slate-500">{r.group}</span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
