import { env } from './env';

export interface MenuItemNode {
  id: string;
  label: string;
  url: string;
  icon: string | null;
  isExternal: boolean;
  openInNewTab: boolean;
  children: MenuItemNode[];
}

export interface MenuTree {
  location: string;
  title: string | null;
  items: MenuItemNode[];
}

export interface SiteSettings {
  contact?: { email?: string; phone?: string; address?: string };
  social?: { label: string; url: string }[];
  footer?: { tagline?: string };
  downloads?: { companyProfile?: string };
  [key: string]: unknown;
}

const REVALIDATE = 300;

async function getJson<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${env.serverApiUrl}${path}`, {
      next: { revalidate: REVALIDATE },
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

/** Default navigation used if the CMS has no menu configured yet. */
const FALLBACK_HEADER: MenuTree = {
  location: 'header',
  title: 'Main',
  items: [
    { id: 'h-about', label: 'About Us', url: '/about', icon: null, isExternal: false, openInNewTab: false, children: [] },
    { id: 'h-services', label: 'Our Services', url: '/services', icon: null, isExternal: false, openInNewTab: false, children: [] },
    { id: 'h-industries', label: 'Industries', url: '/industries', icon: null, isExternal: false, openInNewTab: false, children: [] },
    { id: 'h-insights', label: 'Blogs & Insights', url: '/blogs', icon: null, isExternal: false, openInNewTab: false, children: [] },
    { id: 'h-careers', label: 'Careers', url: '/career', icon: null, isExternal: false, openInNewTab: false, children: [] },
    { id: 'h-contact', label: 'Contact Us', url: '/contact', icon: null, isExternal: false, openInNewTab: false, children: [] },
  ],
};

export function getMenu(location: string, fallback?: MenuTree): Promise<MenuTree> {
  const fb = fallback ?? { location, title: null, items: [] };
  return getJson<MenuTree>(`/menus/${location}`, fb);
}

export function getHeaderMenu(): Promise<MenuTree> {
  return getMenu('header', FALLBACK_HEADER);
}

export function getSiteSettings(): Promise<SiteSettings> {
  return getJson<SiteSettings>('/site-settings', {});
}

export interface Banner {
  key: string;
  title: string | null;
  subtitle: string | null;
  description: string | null;
  bannerImageUrl: string | null;
}

/** Fetch a keyed hero/banner block; returns null if not configured. */
export function getBanner(key: string): Promise<Banner | null> {
  return getJson<Banner | null>(`/banners/${key}`, null);
}
