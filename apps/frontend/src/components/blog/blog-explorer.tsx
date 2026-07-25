'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Search, ArrowRight, ArrowUpRight, Clock, User, MessageCircle, ShieldCheck,
  Globe, Code, Smartphone, Cloud, ClipboardCheck, Sparkles, Layers, type LucideIcon,
} from 'lucide-react';
import type { Blog } from '@/lib/blog';
import { BlogCard } from '@/components/blog-card';
import { NewsletterSignup } from '@/components/newsletter-signup';
import { whatsappUrl } from '@/lib/lead';

const CAT_ICON: { match: RegExp; icon: LucideIcon }[] = [
  { match: /web/i, icon: Globe },
  { match: /api/i, icon: Code },
  { match: /mobile/i, icon: Smartphone },
  { match: /cloud/i, icon: Cloud },
  { match: /complian|grc|iso|soc|privacy|audit/i, icon: ClipboardCheck },
  { match: /threat|trend|incident|news/i, icon: ShieldCheck },
];
function catIcon(cat: string): LucideIcon {
  return CAT_ICON.find((c) => c.match.test(cat))?.icon ?? Layers;
}
function fmt(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

const PAGE = 6;

export function BlogExplorer({ blogs }: { blogs: Blog[] }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [limit, setLimit] = useState(PAGE);

  const categories = useMemo(() => {
    const m = new Map<string, number>();
    blogs.forEach((b) => m.set(b.category, (m.get(b.category) ?? 0) + 1));
    return Array.from(m.entries()).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  }, [blogs]);

  const topics = categories.slice(0, 6).map((c) => c.name);

  const featured = blogs[0];
  const rest = blogs.slice(1);

  const filtered = useMemo(() => {
    const text = q.trim().toLowerCase();
    return rest.filter((b) => {
      if (cat && b.category !== cat) return false;
      if (!text) return true;
      return [b.title, b.description, b.category].some((f) => (f ?? '').toLowerCase().includes(text));
    });
  }, [rest, q, cat]);

  const visible = filtered.slice(0, limit);
  const recent = blogs.slice(0, 5);

  return (
    <div>
      {/* Hero search + chips */}
      <div className="mx-auto max-w-4xl px-6 pt-10 text-center">
        <div className="relative mx-auto max-w-xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setLimit(PAGE); }}
            placeholder="Search articles — VAPT, ISO 27001, cloud…"
            className="w-full rounded-full border border-white/10 bg-white/5 py-3.5 pl-12 pr-4 text-white placeholder:text-slate-500 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/25"
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button onClick={() => setCat('')} className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${!cat ? 'bg-brand-500 text-white' : 'border border-white/10 bg-white/5 text-slate-300 hover:text-white'}`}>All</button>
          {topics.map((t) => (
            <button key={t} onClick={() => { setCat(t); setLimit(PAGE); }} className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${cat === t ? 'bg-brand-500 text-white' : 'border border-white/10 bg-white/5 text-slate-300 hover:text-white'}`}>{t}</button>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a href="#categories" className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-white/10">Browse categories</a>
          <Link href="/free-assessment" className="rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-400">Free security assessment</Link>
          <Link href="/contact" className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-white/10">Contact an expert</Link>
        </div>
      </div>

      {/* Featured */}
      {featured && !q && !cat && (
        <section className="mx-auto max-w-6xl px-6 pt-14">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-300">Featured</p>
          <Link href={`/blogs/${featured.slug}`} className="group mt-4 grid overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-brand-400/40 md:grid-cols-2">
            {featured.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={featured.imageUrl} alt={featured.title} className="h-56 w-full object-cover md:h-full" />
            )}
            <div className="flex flex-col justify-center p-7">
              <span className="w-fit rounded-full bg-brand-500/15 px-3 py-1 text-xs font-medium text-brand-200">{featured.category}</span>
              <h2 className="mt-3 text-2xl font-bold leading-tight text-white group-hover:text-brand-200">{featured.title}</h2>
              <p className="mt-2 line-clamp-3 text-slate-400">{featured.description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <time>{fmt(featured.postedDate)}</time>
                {featured.author && <span className="inline-flex items-center gap-1"><User className="h-3.5 w-3.5" /> {featured.author}</span>}
                {featured.readingTime && <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {featured.readingTime}</span>}
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-300">Read article <ArrowRight className="h-4 w-4" /></span>
            </div>
          </Link>
        </section>
      )}

      {/* Category cards */}
      <section id="categories" className="mx-auto max-w-6xl px-6 pt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold tracking-tight text-white">Explore by topic</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => {
            const Icon = catIcon(c.name);
            return (
              <button key={c.name} onClick={() => { setCat(c.name); setLimit(PAGE); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${cat === c.name ? 'border-brand-400 bg-brand-500/10' : 'border-white/10 bg-white/5 hover:border-brand-400/40'}`}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white"><Icon className="h-5 w-5" /></span>
                <span>
                  <span className="block text-sm font-semibold text-white">{c.name}</span>
                  <span className="text-xs text-slate-500">{c.count} article{c.count === 1 ? '' : 's'}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Grid + sidebar */}
      <section className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold tracking-tight text-white">{cat || (q ? 'Search results' : 'Latest articles')}</h2>
              <span className="text-sm text-slate-400">{filtered.length} article{filtered.length === 1 ? '' : 's'}</span>
            </div>
            {visible.length === 0 ? (
              <p className="mt-6 rounded-xl border border-white/10 bg-white/5 p-6 text-slate-400">No articles match your search. Try another keyword or category.</p>
            ) : (
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                {visible.map((b) => (<BlogCard key={b.id} blog={b} />))}
              </div>
            )}
            {limit < filtered.length && (
              <div className="mt-8 text-center">
                <button onClick={() => setLimit((l) => l + PAGE)} className="rounded-full border border-white/20 px-6 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-white/10">Load more articles</button>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-300">Categories</h3>
              <ul className="mt-3 space-y-1.5">
                {categories.map((c) => (
                  <li key={c.name}>
                    <button onClick={() => { setCat(c.name); setLimit(PAGE); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex w-full items-center justify-between text-sm text-slate-300 hover:text-white">
                      <span>{c.name}</span><span className="text-xs text-slate-500">{c.count}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-300">Recent posts</h3>
              <ul className="mt-3 space-y-3">
                {recent.map((b) => (
                  <li key={b.id}>
                    <Link href={`/blogs/${b.slug}`} className="group flex items-start gap-2 text-sm text-slate-300 hover:text-white">
                      <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-400" />
                      <span className="line-clamp-2">{b.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-brand-400/20 bg-brand-500/10 p-5">
              <h3 className="text-sm font-semibold text-white">Not sure where to start?</h3>
              <p className="mt-1.5 text-xs text-slate-300">Get a free scope and quote in under a minute, or talk to a practitioner.</p>
              <div className="mt-3 flex flex-col gap-2">
                <Link href="/free-assessment" className="rounded-lg bg-brand-500 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-brand-400">Free assessment</Link>
                <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#25D366] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1ebe5b]"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-white"><Sparkles className="h-4 w-4 text-brand-300" /> Get security insights</h3>
              <p className="mt-1.5 text-xs text-slate-400">Practical VAPT and compliance tips, a few times a month. No spam.</p>
              <div className="mt-3"><NewsletterSignup /></div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
