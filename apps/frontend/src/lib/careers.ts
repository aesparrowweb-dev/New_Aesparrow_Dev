import { env } from './env';
import type { Paginated } from './blog';

export interface Job {
  id: string;
  slug: string;
  title: string;
  department: string | null;
  location: string | null;
  employmentType: string | null;
  description: string;
  requirements: string[];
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

export async function listJobs(): Promise<Job[]> {
  try {
    return (await getJson<Paginated<Job>>('/careers?pageSize=50')).data;
  } catch {
    return [];
  }
}

export async function getJob(slug: string): Promise<Job | null> {
  try {
    return await getJson<Job>(`/careers/${encodeURIComponent(slug)}`);
  } catch {
    return null;
  }
}
