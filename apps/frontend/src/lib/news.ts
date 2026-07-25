import { env } from './env';
import type { Paginated } from './blog';

export interface NewsPost {
  id: string;
  slug: string;
  title: string;
  type: 'NEWS' | 'EVENT';
  excerpt: string | null;
  body: string;
  imageUrl: string | null;
  eventDate: string | null;
  location: string | null;
  publishedAt: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
}

const REVALIDATE = 120;

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${env.serverApiUrl}${path}`, {
    next: { revalidate: REVALIDATE },
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return (await res.json()) as T;
}

export async function listNews(): Promise<NewsPost[]> {
  try {
    return (await getJson<Paginated<NewsPost>>('/news?pageSize=50')).data;
  } catch {
    return [];
  }
}

export async function getNews(slug: string): Promise<NewsPost | null> {
  try {
    return await getJson<NewsPost>(`/news/${encodeURIComponent(slug)}`);
  } catch {
    return null;
  }
}
