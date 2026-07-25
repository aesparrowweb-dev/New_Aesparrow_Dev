import { env } from './env';

export interface Blog {
  id: string;
  slug: string;
  title: string;
  description: string;
  imageUrl: string | null;
  category: string;
  postedDate: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string | null;
  // Optional rich-article fields (cornerstone content). Plain DB blogs omit these.
  author?: string | null;
  readingTime?: string | null;
  keyTakeaways?: string[];
  sections?: { heading: string; body: string[] }[];
  faqs?: { question: string; answer: string }[];
  relatedServices?: { label: string; href: string }[];
}

export interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
}

/**
 * Server-side data access for blogs. Uses native fetch with Next's `revalidate`
 * so list/detail pages are statically generated and refreshed via ISR (60s),
 * giving SSG-level performance with near-real-time content updates.
 */
const REVALIDATE_SECONDS = 60;

async function getJson<T>(path: string, revalidate = REVALIDATE_SECONDS): Promise<T> {
  const res = await fetch(`${env.serverApiUrl}${path}`, {
    next: { revalidate },
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return (await res.json()) as T;
}

/**
 * Blog reads fall back to the static legacy articles (lib/legacy-blogs.ts)
 * when the API is unreachable or unseeded, so the blog pages and homepage
 * strip always render. Live CMS data takes precedence when available.
 */
export async function listBlogs(page = 1, pageSize = 9): Promise<Paginated<Blog>> {
  try {
    const res = await getJson<Paginated<Blog>>(`/blogs?page=${page}&pageSize=${pageSize}`);
    if (res.data.length > 0) return res;
  } catch {
    // fall through to static articles
  }
  const { ARTICLES } = await import('./blog-articles');
  const { fallbackBlogList } = await import('./legacy-blogs');
  const data = [...ARTICLES, ...fallbackBlogList()].slice(0, pageSize);
  return { data, meta: { total: data.length, page: 1, pageSize: data.length, totalPages: 1 } };
}

export async function getBlog(slug: string): Promise<Blog | null> {
  try {
    return await getJson<Blog>(`/blogs/${encodeURIComponent(slug)}`);
  } catch {
    const { getArticle } = await import('./blog-articles');
    const { fallbackBlog } = await import('./legacy-blogs');
    return getArticle(slug) ?? fallbackBlog(slug);
  }
}
