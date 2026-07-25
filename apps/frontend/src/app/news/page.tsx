import type { Metadata } from 'next';
import Link from 'next/link';
import { Calendar, MapPin } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Reveal } from '@/components/reveal';
import { listNews } from '@/lib/news';
import { env } from '@/lib/env';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'News & Events',
  description: 'The latest news, announcements, and events from Aesparrow Consulting.',
  alternates: { canonical: `${env.siteUrl}/news` },
  openGraph: { title: 'News & Events · Aesparrow Consulting', url: `${env.siteUrl}/news` },
};

export default async function NewsPage() {
  const posts = await listNews();

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-brand-950">
      <SiteHeader />
      <section className="mx-auto max-w-5xl px-6 pb-8 pt-10">
        <Reveal direction="up">
          <p className="text-sm font-medium uppercase tracking-wider text-brand-300">Newsroom</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">News &amp; events</h1>
          <p className="mt-4 max-w-2xl text-slate-300">
            Announcements, milestones, and the talks and webinars where you can meet the team.
          </p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-24">
        {posts.length === 0 ? (
          <p className="text-slate-400">Nothing published yet — check back soon.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {posts.map((p, i) => (
              <Reveal key={p.id} direction="up" delay={(i % 2) * 0.1}>
              <Link
                href={`/news/${p.slug}`}
                className="group block h-full rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-brand-400/40 hover:shadow-xl"
              >
                <span className="inline-block rounded-full bg-brand-500/15 px-2 py-0.5 text-xs text-brand-200">
                  {p.type === 'EVENT' ? 'Event' : 'News'}
                </span>
                <h2 className="mt-3 text-xl font-semibold group-hover:text-white">{p.title}</h2>
                {p.excerpt && <p className="mt-2 line-clamp-2 text-slate-400">{p.excerpt}</p>}
                <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                  {p.eventDate && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(p.eventDate).toLocaleDateString()}
                    </span>
                  )}
                  {p.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {p.location}
                    </span>
                  )}
                </div>
              </Link>
              </Reveal>
            ))}
          </div>
        )}
      </section>
      <SiteFooter />
    </main>
  );
}
