import type { MetadataRoute } from 'next';
import { env } from '@/lib/env';
import { listBlogs } from '@/lib/blog';
import { listServices } from '@/lib/services';
import { listIndustryPages } from '@/lib/industries';
import { listCaseStudies } from '@/lib/case-studies';
import { listNews } from '@/lib/news';
import { listJobs } from '@/lib/careers';

export const revalidate = 300;

/** Static routes + published blogs, services, and sub-services. Refreshed via ISR. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes = ['', '/about', '/why-aesparrow', '/free-assessment', '/services', '/industries', '/blogs', '/news', '/case-studies', '/career', '/contact', '/faqs', '/company-profile', '/privacy-policy', '/terms', '/cookie-policy'];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((path) => ({
    url: `${env.siteUrl}${path}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: path === '' ? 1 : 0.7,
  }));

  try {
    const blogs = await listBlogs(1, 100);
    for (const blog of blogs.data) {
      entries.push({
        url: `${env.siteUrl}/blogs/${blog.slug}`,
        lastModified: new Date(blog.postedDate),
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    }
  } catch {
    // Sitemap still returns earlier entries if the blogs API is unavailable.
  }

  try {
    const services = await listServices(1, 100);
    for (const svc of services.data) {
      entries.push({
        url: `${env.siteUrl}/services/${svc.slug}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.8,
      });
      for (const sub of svc.subServices) {
        entries.push({
          url: `${env.siteUrl}/services/${svc.slug}/${sub.slug}`,
          lastModified: now,
          changeFrequency: 'monthly',
          priority: 0.6,
        });
      }
    }
  } catch {
    // Sitemap still returns earlier entries if the services API is unavailable.
  }

  try {
    const industries = await listIndustryPages(1, 100);
    for (const page of industries.data) {
      entries.push({
        url: `${env.siteUrl}/industries/${page.slug}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    }
  } catch {
    // Sitemap still returns earlier entries if the industries API is unavailable.
  }

  try {
    const studies = await listCaseStudies();
    for (const cs of studies) {
      entries.push({
        url: `${env.siteUrl}/case-studies/${cs.slug}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    }
  } catch {
    // Sitemap still returns earlier entries if the case-studies API is unavailable.
  }

  try {
    const news = await listNews();
    for (const n of news) {
      entries.push({
        url: `${env.siteUrl}/news/${n.slug}`,
        lastModified: n.publishedAt ? new Date(n.publishedAt) : now,
        changeFrequency: 'monthly',
        priority: 0.5,
      });
    }
  } catch {
    // Sitemap still returns earlier entries if the news API is unavailable.
  }

  try {
    const jobs = await listJobs();
    for (const j of jobs) {
      entries.push({ url: `${env.siteUrl}/career/${j.slug}`, lastModified: now, changeFrequency: 'weekly', priority: 0.5 });
    }
  } catch {
    // Sitemap still returns earlier entries if the careers API is unavailable.
  }

  const extraStatic = ['/faqs', '/case-studies', '/news', '/career'];
  for (const path of extraStatic) {
    entries.push({ url: `${env.siteUrl}${path}`, lastModified: now, changeFrequency: 'weekly', priority: 0.5 });
  }

  return entries;
}
