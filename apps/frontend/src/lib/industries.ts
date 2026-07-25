import { env } from './env';
import type { Paginated } from './blog';

export interface IndustryPage {
  id: string;
  slug: string;
  title: string;
  imageUrl: string | null;
  challenges: string[];
  solutions: string[];
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
}

export interface IndustryCard {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  imageAltText: string | null;
}

const REVALIDATE_SECONDS = 120;

async function getJson<T>(path: string, revalidate = REVALIDATE_SECONDS): Promise<T> {
  const res = await fetch(`${env.serverApiUrl}${path}`, {
    next: { revalidate },
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return (await res.json()) as T;
}

/**
 * Industry reads fall back to the static legacy catalogue
 * (lib/legacy-industries.ts) when the API is unreachable or unseeded — so
 * /industries, /industries/[slug], and the About page grid always render.
 * Live CMS data takes precedence when available.
 */
export async function listIndustryPages(page = 1, pageSize = 50): Promise<Paginated<IndustryPage>> {
  try {
    const res = await getJson<Paginated<IndustryPage>>(`/industries?page=${page}&pageSize=${pageSize}`);
    if (res.data.length > 0) return res;
  } catch {
    // fall through to static catalogue
  }
  const { INDUSTRIES, industryToPage } = await import('./industries-content');
  const { fallbackIndustryList } = await import('./legacy-industries');
  const contentPages = INDUSTRIES.map(industryToPage);
  const seen = new Set(contentPages.map((c) => c.slug));
  const data = [...contentPages, ...fallbackIndustryList().filter((l) => !seen.has(l.slug))];
  return { data, meta: { total: data.length, page: 1, pageSize: data.length, totalPages: 1 } };
}

export async function getIndustryPage(slug: string): Promise<IndustryPage | null> {
  try {
    const page = await getJson<IndustryPage>(`/industries/${encodeURIComponent(slug)}`);
    if (page.challenges.length > 0 || page.solutions.length > 0) return page;
  } catch {
    // fall through to static catalogue
  }
  const { getIndustryContent, industryToPage } = await import('./industries-content');
  const { fallbackIndustry } = await import('./legacy-industries');
  const content = getIndustryContent(slug);
  return content ? industryToPage(content) : fallbackIndustry(slug);
}
