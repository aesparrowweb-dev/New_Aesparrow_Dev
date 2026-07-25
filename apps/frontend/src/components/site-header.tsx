import { getHeaderMenu } from '@/lib/cms';
import { listServices } from '@/lib/services';
import { FALLBACK_SERVICES_TREE, type FallbackService } from '@/lib/services-fallback';
import { LANDING_SERVICES } from '@/lib/landing-services';
import { MainNav } from '@/components/main-nav';

/**
 * CMS-driven primary navigation (Server Component).
 * Fetches the header menu and the live services tree for the mega-menu;
 * falls back to the static legacy services tree if the API is unavailable,
 * so navigation always works.
 */
export async function SiteHeader() {
  const menu = await getHeaderMenu();

  let services: FallbackService[] = FALLBACK_SERVICES_TREE;
  try {
    const live = (await listServices()).data;
    if (live.length > 0) {
      services = live.map((svc) => ({
        slug: svc.slug,
        title: svc.headerTitle ?? svc.title,
        fullTitle: svc.title,
        mainBannerUrl: svc.mainBannerUrl,
        desc1: svc.desc1,
        subs: svc.subServices.map((sub) => ({ slug: sub.slug, title: sub.title })),
      }));
    }
  } catch {
    // keep static fallback
  }

  // Always surface the flagship landing-page services in the mega-menu, even
  // when the DB only holds the legacy set (deduped by slug; live data wins).
  const seen = new Set(services.map((s) => s.slug));
  for (const ls of LANDING_SERVICES) {
    if (!seen.has(ls.slug)) {
      services.push({
        slug: ls.slug,
        title: ls.headerTitle ?? ls.title,
        fullTitle: ls.title,
        mainBannerUrl: ls.mainBannerUrl,
        desc1: ls.desc1,
        subs: [],
      });
      seen.add(ls.slug);
    }
  }

  return <MainNav items={menu.items} services={services} />;
}
