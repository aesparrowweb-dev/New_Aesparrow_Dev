import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Check, Clock, User } from 'lucide-react';
import { getBlog, listBlogs } from '@/lib/blog';
import { env } from '@/lib/env';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { ServiceLeadForm } from '@/components/service-lead-form';
import { ReadingProgress } from '@/components/blog/reading-progress';
import { ShareButtons } from '@/components/blog/share-buttons';

export const revalidate = 60;

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const blog = await getBlog(params.slug);
  if (!blog) return { title: 'Article not found' };
  const url = `${env.siteUrl}/blogs/${blog.slug}`;
  const title = blog.metaTitle ?? blog.title;
  const description = blog.metaDescription ?? blog.description.slice(0, 160);
  return {
    title,
    description,
    keywords: blog.metaKeywords ?? undefined,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      title,
      description,
      url,
      images: blog.imageUrl ? [{ url: blog.imageUrl }] : undefined,
      publishedTime: blog.postedDate,
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const blog = await getBlog(params.slug);
  if (!blog) notFound();

  const url = `${env.siteUrl}/blogs/${blog.slug}`;
  const sections = blog.sections ?? [];
  const faqs = blog.faqs ?? [];
  const takeaways = blog.keyTakeaways ?? [];
  const relatedServices = blog.relatedServices ?? [];

  const related = (await listBlogs(1, 4).then((r) => r.data).catch(() => []))
    .filter((b) => b.slug !== blog.slug)
    .slice(0, 3);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: blog.title,
    description: blog.metaDescription ?? blog.description.slice(0, 160),
    datePublished: blog.postedDate,
    dateModified: blog.postedDate,
    articleSection: blog.category,
    image: blog.imageUrl ?? undefined,
    author: { '@type': 'Organization', name: blog.author ?? 'Aesparrow Consulting Pvt. Ltd.' },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    publisher: { '@type': 'Organization', name: 'Aesparrow Consulting Pvt. Ltd.', url: env.siteUrl },
  };
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: env.siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Insights', item: `${env.siteUrl}/blogs` },
      { '@type': 'ListItem', position: 3, name: blog.title, item: url },
    ],
  };
  const faqJsonLd =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
        }
      : null;

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-brand-950">
      <ReadingProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {faqJsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />}

      <SiteHeader />

      <article className="mx-auto max-w-3xl px-6 pb-24 pt-6">
        <Link href="/blogs" className="inline-flex items-center gap-1 text-sm text-brand-300 hover:text-brand-200">
          <ArrowLeft className="h-4 w-4" /> All insights
        </Link>

        <div className="mt-6">
          <span className="inline-block rounded-full bg-brand-500/15 px-3 py-1 text-xs font-medium text-brand-200">
            {blog.category}
          </span>
          <h1 className="mt-4 text-balance text-4xl font-bold leading-tight tracking-tight">{blog.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-400">
            <time dateTime={blog.postedDate}>
              {new Date(blog.postedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </time>
            {blog.author && <span className="inline-flex items-center gap-1"><User className="h-3.5 w-3.5" /> {blog.author}</span>}
            {blog.readingTime && <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {blog.readingTime}</span>}
          </div>
          <div className="mt-4"><ShareButtons url={url} title={blog.title} /></div>
        </div>

        {blog.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={blog.imageUrl} alt={blog.title} className="mt-8 h-64 w-full rounded-2xl border border-white/10 object-cover sm:h-80" />
        )}

        {/* Intro */}
        <p className="mt-8 text-lg leading-relaxed text-slate-200">{blog.description}</p>

        {/* Key takeaways */}
        {takeaways.length > 0 && (
          <div className="mt-8 rounded-2xl border border-brand-400/20 bg-brand-500/10 p-6">
            <h2 className="text-lg font-bold text-white">Key takeaways</h2>
            <ul className="mt-3 space-y-2">
              {takeaways.map((t, i) => (
                <li key={i} className="flex items-start gap-2 text-slate-200">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-brand-400" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Table of contents */}
        {sections.length > 0 && (
          <nav className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-300">On this page</p>
            <ol className="mt-3 space-y-1.5 text-sm text-slate-300">
              {sections.map((sec, i) => (
                <li key={i}>
                  <a href={`#s-${i}`} className="hover:text-white">
                    {i + 1}. {sec.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* Body */}
        {sections.length > 0 ? (
          <div className="mt-10 space-y-10">
            {sections.map((sec, i) => (
              <section key={i} id={`s-${i}`} className="scroll-mt-24">
                <h2 className="text-2xl font-bold tracking-tight text-white">{sec.heading}</h2>
                <div className="mt-3 space-y-4">
                  {sec.body.map((para, j) => (
                    <p key={j} className="leading-relaxed text-slate-300">{para}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {blog.description.split('\n').map((para, i) => (
              <p key={i} className="leading-relaxed text-slate-300">{para}</p>
            ))}
          </div>
        )}

        {/* FAQs */}
        {faqs.length > 0 && (
          <section className="mt-12">
            <h2 className="text-2xl font-bold tracking-tight text-white">Frequently asked questions</h2>
            <div className="mt-5 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/5">
              {faqs.map((f, i) => (
                <details key={i} className="group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-100 group-open:text-white">
                    {f.question}
                    <span className="shrink-0 text-brand-300 transition-transform duration-300 group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-slate-300">{f.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Lead CTA */}
        <div className="mt-12 grid gap-6 rounded-2xl border border-brand-400/20 bg-brand-500/5 p-6 sm:grid-cols-2 sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-white">Put this into practice</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Get a free, no-obligation security assessment, or talk to a senior Aesparrow practitioner about your goals.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/free-assessment" className="rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-400">
                Free assessment
              </Link>
              <Link href="/contact" className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-white/10">
                Contact us
              </Link>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-5">
            <ServiceLeadForm service={blog.category} />
          </div>
        </div>

        {/* Related services */}
        {relatedServices.length > 0 && (
          <section className="mt-12">
            <h2 className="text-lg font-bold text-white">Related services</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {relatedServices.map((r) => (
                <Link key={r.href} href={r.href} className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:border-brand-400/40 hover:text-white">
                  {r.label} <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Related blogs */}
        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="text-lg font-bold text-white">Keep reading</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {related.map((b) => (
                <Link key={b.id} href={`/blogs/${b.slug}`} className="group rounded-xl border border-white/10 bg-white/5 p-4 transition hover:border-brand-400/40">
                  <span className="text-[11px] font-medium text-brand-300">{b.category}</span>
                  <h3 className="mt-1 text-sm font-semibold text-white group-hover:text-brand-200">{b.title}</h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>

      <SiteFooter />
    </main>
  );
}
