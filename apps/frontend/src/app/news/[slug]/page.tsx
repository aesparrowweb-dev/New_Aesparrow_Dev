import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, MapPin } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { getNews } from '@/lib/news';
import { env } from '@/lib/env';

export const revalidate = 120;

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await getNews(params.slug);
  if (!post) return { title: 'Not found' };
  const url = `${env.siteUrl}/news/${post.slug}`;
  const title = post.metaTitle ?? post.title;
  const description = post.metaDescription ?? post.excerpt ?? post.body.slice(0, 160);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'article', title, description, url, images: post.imageUrl ? [{ url: post.imageUrl }] : undefined },
  };
}

export default async function NewsDetail({ params }: PageProps) {
  const post = await getNews(params.slug);
  if (!post) notFound();

  const url = `${env.siteUrl}/news/${post.slug}`;
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': post.type === 'EVENT' ? 'Event' : 'NewsArticle',
    name: post.title,
    headline: post.title,
    description: post.excerpt ?? post.body.slice(0, 160),
    ...(post.eventDate ? { startDate: post.eventDate } : {}),
    ...(post.location ? { location: { '@type': 'Place', name: post.location } } : {}),
    datePublished: post.publishedAt ?? undefined,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-brand-950">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <SiteHeader />
      <article className="mx-auto max-w-3xl px-6 pb-24 pt-6">
        <Link href="/news" className="inline-flex items-center gap-1 text-sm text-brand-300 hover:text-brand-200">
          <ArrowLeft className="h-4 w-4" /> Newsroom
        </Link>
        <span className="mt-6 inline-block rounded-full bg-brand-500/15 px-2 py-0.5 text-xs text-brand-200">
          {post.type === 'EVENT' ? 'Event' : 'News'}
        </span>
        <h1 className="mt-3 text-balance text-4xl font-bold leading-tight tracking-tight">{post.title}</h1>
        <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-400">
          {post.eventDate && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {new Date(post.eventDate).toLocaleDateString()}
            </span>
          )}
          {post.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {post.location}
            </span>
          )}
        </div>
        <div className="prose prose-invert mt-8 max-w-none">
          {post.body.split('\n').map((para, i) => (
            <p key={i} className="leading-relaxed text-slate-300">
              {para}
            </p>
          ))}
        </div>
      </article>
      <SiteFooter />
    </main>
  );
}
