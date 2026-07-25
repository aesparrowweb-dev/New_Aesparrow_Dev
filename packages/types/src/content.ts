/**
 * Cross-cutting content/CMS enums shared by backend and frontend.
 * Mirrors the Prisma enums of the same name (kept in sync intentionally).
 */

/** Publishing lifecycle applied to every CMS-managed entity. */
export enum ContentStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

/** Lifecycle status of an inbound lead/contact request. */
export enum LeadStatus {
  NEW = 'NEW',
  CONTACTED = 'CONTACTED',
  QUALIFIED = 'QUALIFIED',
  WON = 'WON',
  LOST = 'LOST',
}

/** Standard paginated envelope returned by every list endpoint. */
export interface Paginated<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

/** Reusable SEO metadata shape surfaced on every public page. */
export interface SeoMetaData {
  metaTitle?: string | null;
  metaDescription?: string | null;
  metaKeywords?: string | null;
  canonicalUrl?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
  robots?: string | null;
}
