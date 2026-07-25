import type { Metadata } from 'next';
import { listBlogs } from '@/lib/blog';
import { env } from '@/lib/env';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { PageBanner } from '@/components/page-banner';
import { BlogExplorer } from '@/components/blog/blog-explorer';

export const metadata: Metadata = {
  title: 'Cybersecurity Blog & Knowledge Center',
  description:
    'Practical cybersecurity, VAPT, cloud and compliance insights from Aesparrow — OWASP, ISO 27001, SOC 2, API security and more. Learn, then secure with confidence.',
  alternates: { canonical: `${env.siteUrl}/blogs` },
  openGraph: {
    title: 'Cybersecurity Blog & Knowledge Center · Aesparrow',
    description: 'Practical cybersecurity, VAPT, cloud and compliance insights from Aesparrow.',
    url: `${env.siteUrl}/blogs`,
  },
};

export const revalidate = 60;

export default async function BlogsPage() {
  const blogs = await listBlogs(1, 100).then((r) => r.data).catch(() => []);

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Aesparrow Cybersecurity Blog',
    description: 'Cybersecurity, VAPT and compliance insights from Aesparrow Consulting.',
    url: `${env.siteUrl}/blogs`,
    blogPost: blogs.slice(0, 20).map((b) => ({
      '@type': 'BlogPosting',
      headline: b.title,
      datePublished: b.postedDate,
      url: `${env.siteUrl}/blogs/${b.slug}`,
    })),
  };
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: env.siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${env.siteUrl}/blogs` },
    ],
  };

  return (
    <main className="min-h-screen bg-[#0a1a33]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <SiteHeader />

      <PageBanner
        title="Cybersecurity Knowledge Center"
        subtitle="Practical, no-nonsense insights on VAPT, cloud security, and compliance — written by practitioners."
        imageUrl="/images/blogs/blog-banner.avif"
      />

      {blogs.length === 0 ? (
        <section className="mx-auto max-w-6xl px-6 py-20">
          <p className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-6 text-amber-200">
            Articles are temporarily unavailable. Please check back shortly.
          </p>
        </section>
      ) : (
        <BlogExplorer blogs={blogs} />
      )}

      <SiteFooter />
    </main>
  );
}
