import { env } from './env';
import type { Paginated } from './blog';

/** Legacy content stores list entries as plain strings OR {title, description}. */
export type ListEntry = string | { title?: string; description?: string };

/** A titled content section (e.g. "What We Test For", "Tools We Use"). */
export interface ContentSection {
  title?: string;
  description?: string;
  items: ListEntry[];
}

/**
 * Normalise the includes/benefits JSON into titled sections.
 * Accepts: null · plain entry arrays (older data) · section arrays (legacy import).
 */
export function toSections(value: unknown, defaultTitle: string): ContentSection[] {
  if (!Array.isArray(value) || value.length === 0) return [];
  const looksLikeSection = (x: unknown): x is ContentSection =>
    typeof x === 'object' && x !== null && Array.isArray((x as ContentSection).items);
  if (value.every(looksLikeSection)) return value as ContentSection[];
  return [{ title: defaultTitle, items: value as ListEntry[] }];
}

export interface SubService {
  id: string;
  slug: string;
  title: string;
  subTitle: string | null;
  desc1: string | null;
  desc2: string | null;
  subImgUrl: string | null;
  includes: unknown;
  benefits: unknown;
  metaTitle: string | null;
  metaDescription: string | null;
}

export interface ServiceSectionItem {
  title?: string;
  description?: string;
}
/** A rich landing-page section: heading + intro + optional numbered items. */
export interface ServiceSection {
  title: string;
  description?: string;
  items?: ServiceSectionItem[];
  /** 'grid' (numbered cards) | 'list' (bulleted) | 'prose' (paragraph). */
  kind?: 'grid' | 'list' | 'prose';
}
export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface Service {
  id: string;
  slug: string;
  title: string;
  headerTitle: string | null;
  desc1: string | null;
  desc2: string | null;
  conclusion: string | null;
  mainBannerUrl: string | null;
  whyChooseTitle: string | null;
  whyChoose: { title?: string; description?: string; icon?: string }[] | null;
  sections?: ServiceSection[] | null;
  faqs?: ServiceFaq[] | null;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string | null;
  subServices: SubService[];
}

export type SubServiceWithParent = SubService & { service: Service };

const REVALIDATE_SECONDS = 120;

async function getJson<T>(path: string, revalidate = REVALIDATE_SECONDS): Promise<T> {
  const res = await fetch(`${env.serverApiUrl}${path}`, {
    next: { revalidate },
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return (await res.json()) as T;
}

/** True when an API service payload actually carries content (vs. a sparse/older row). */
function serviceHasContent(svc: Service): boolean {
  return Boolean(svc.desc1) && svc.subServices.length > 0;
}

function subServiceHasContent(sub: SubService): boolean {
  const nonEmpty = (v: unknown) => Array.isArray(v) && v.length > 0;
  return Boolean(sub.desc1) || nonEmpty(sub.includes) || nonEmpty(sub.benefits);
}

/**
 * All service reads fall back to the full static legacy catalogue
 * (lib/legacy-services.ts) when the API is unreachable, unseeded, or returns
 * sparse rows — so the services menu, pages, and every sub-service page always
 * render their complete content.
 */
export async function listServices(page = 1, pageSize = 50): Promise<Paginated<Service>> {
  try {
    const res = await getJson<Paginated<Service>>(`/services?page=${page}&pageSize=${pageSize}`);
    if (res.data.length > 0) return res;
  } catch {
    // fall through to static catalogue
  }
  const { LANDING_SERVICES } = await import('./landing-services');
  const { fallbackServicesList } = await import('./legacy-services');
  const data = [...LANDING_SERVICES, ...fallbackServicesList()];
  return { data, meta: { total: data.length, page: 1, pageSize: data.length, totalPages: 1 } };
}

export async function getService(slug: string): Promise<Service | null> {
  try {
    const svc = await getJson<Service>(`/services/${encodeURIComponent(slug)}`);
    if (serviceHasContent(svc)) return svc;
  } catch {
    // fall through to static catalogue
  }
  const { getLandingService } = await import('./landing-services');
  const { fallbackService } = await import('./legacy-services');
  return getLandingService(slug) ?? fallbackService(slug);
}

export async function getSubService(
  slug: string,
  subSlug: string,
): Promise<SubServiceWithParent | null> {
  try {
    const sub = await getJson<SubServiceWithParent>(
      `/services/${encodeURIComponent(slug)}/${encodeURIComponent(subSlug)}`,
    );
    if (subServiceHasContent(sub)) return sub;
  } catch {
    // fall through to static catalogue
  }
  const { fallbackSubService } = await import('./legacy-services');
  return fallbackSubService(slug, subSlug);
}
