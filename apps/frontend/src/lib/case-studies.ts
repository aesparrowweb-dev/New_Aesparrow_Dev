import { env } from './env';
import type { Paginated } from './blog';

export interface CaseStudy {
  id: string;
  slug: string;
  title: string;
  client: string | null;
  industry: string | null;
  summary: string;
  challenge: string | null;
  solution: string | null;
  result: string | null;
  imageUrl: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string | null;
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

export async function listCaseStudies(): Promise<CaseStudy[]> {
  try {
    return (await getJson<Paginated<CaseStudy>>('/case-studies?pageSize=50')).data;
  } catch {
    return [];
  }
}

export async function getCaseStudy(slug: string): Promise<CaseStudy | null> {
  try {
    return await getJson<CaseStudy>(`/case-studies/${encodeURIComponent(slug)}`);
  } catch {
    return null;
  }
}
