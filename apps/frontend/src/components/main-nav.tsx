'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  ArrowRight,
  ShieldCheck,
  ScanSearch,
  ClipboardCheck,
  Layers,
  FileCheck,
} from 'lucide-react';
import type { MenuItemNode } from '@/lib/cms';
import type { FallbackService } from '@/lib/services-fallback';
import { NavSearch } from '@/components/nav-search';

interface MainNavProps {
  items: MenuItemNode[];
  services: FallbackService[];
}

/** Service groupings for the mega-menu (keeps a long list scannable). */
const SERVICE_CATEGORIES: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  slugs: string[];
}[] = [
  {
    title: 'Offensive & Cloud Security',
    icon: ScanSearch,
    slugs: [
      'web-application-vapt',
      'api-security-testing',
      'mobile-application-vapt',
      'network-vapt',
      'red-team-assessment',
      'ai-security-testing',
      'cloud-security-assessment',
      'vapt-services',
    ],
  },
  {
    title: 'Compliance & GRC',
    icon: ClipboardCheck,
    slugs: [
      'soc-2-compliance',
      'iso-27001-consulting',
      'hipaa-compliance',
      'pci-dss-readiness',
      'data-privacy-consulting',
      'governance-risk-and-compliance',
    ],
  },
  {
    title: 'Audit & Assurance',
    icon: FileCheck,
    slugs: ['iso-27001-internal-audit', 'itgc-audit', 'third-party-risk-assessment'],
  },
  {
    title: 'Advisory & Consulting',
    icon: ShieldCheck,
    slugs: ['vciso-services', 'cybersecurity-consulting-services', 'other-services'],
  },
];

interface MenuCategory {
  title: string;
  Icon: React.ComponentType<{ className?: string }>;
  items: FallbackService[];
}

/** Group the available services into categories; anything unmatched goes to "More". */
function groupServices(services: FallbackService[]): MenuCategory[] {
  const bySlug = new Map(services.map((s) => [s.slug, s]));
  const used = new Set<string>();
  const cats: MenuCategory[] = SERVICE_CATEGORIES.map((c) => {
    const items = c.slugs
      .map((sl) => bySlug.get(sl))
      .filter((s): s is FallbackService => Boolean(s));
    items.forEach((s) => used.add(s.slug));
    return { title: c.title, Icon: c.icon, items };
  }).filter((c) => c.items.length > 0);

  const leftovers = services.filter((s) => !used.has(s.slug));
  if (leftovers.length) cats.push({ title: 'More Services', Icon: Layers, items: leftovers });
  return cats;
}

/**
 * Primary site navigation: logo · About Us · Our Services (categorised
 * mega-menu) · Industries · Blogs & Insights · Careers · Contact Us button,
 * plus a mobile hamburger menu.
 */
export function MainNav({ items, services }: MainNavProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);

  const contact = items.find((i) => i.url === '/contact');
  const links = items.filter((i) => i.url !== '/contact');
  const categories = groupServices(services);

  const isActive = (url: string) => pathname === url || (url !== '/' && pathname.startsWith(url));

  return (
    <header className="relative z-40 bg-black">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" aria-label="Aesparrow Consulting — Home" className="shrink-0">
          <Image src="/images/logo.png" alt="Aesparrow Consulting" width={180} height={64} priority className="h-11 w-auto" />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-8 text-sm lg:flex">
          {links.map((item) =>
            item.url === '/services' ? (
              <div key={item.id} className="group relative">
                <Link
                  href="/services"
                  className={`inline-flex items-center gap-1 font-medium transition ${
                    isActive('/services') ? 'text-white' : 'text-slate-300 group-hover:text-white'
                  }`}
                >
                  <span className="relative">
                    {item.label}
                    <span className="absolute -bottom-1.5 left-0 h-0.5 w-0 rounded-full bg-gradient-to-r from-brand-400 to-brand-500 transition-all duration-300 group-hover:w-full" />
                  </span>
                  <ChevronDown className="h-4 w-4 transition-transform duration-300 group-hover:rotate-180" />
                </Link>

                {/* Mega menu */}
                <div className="invisible absolute left-1/2 top-full z-50 w-[min(1040px,94vw)] -translate-x-1/2 translate-y-1 pt-4 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="absolute left-1/2 top-2.5 h-4 w-4 -translate-x-1/2 rotate-45 rounded-sm border-l border-t border-white/10 bg-slate-900" />

                  <div className="relative flex gap-5 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/95 p-5 shadow-2xl backdrop-blur-xl">
                    {/* Featured rail */}
                    <div className="relative hidden w-60 shrink-0 flex-col justify-between overflow-hidden rounded-xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-6 md:flex">
                      <div className="relative z-10">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-200">What we do</p>
                        <h3 className="mt-3 text-xl font-bold leading-snug text-white">Security that never sleeps.</h3>
                        <p className="mt-2 text-[13px] leading-relaxed text-brand-100/80">
                          Offensive testing, cloud, compliance, audit and advisory — end-to-end protection.
                        </p>
                      </div>
                      <Link
                        href="/services"
                        className="relative z-10 mt-6 inline-flex items-center gap-2 self-start rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 shadow-lg transition hover:gap-3 hover:bg-brand-50"
                      >
                        Explore all services <ArrowRight className="h-4 w-4" />
                      </Link>
                      <ShieldCheck className="pointer-events-none absolute -bottom-7 -right-7 h-36 w-36 text-white/10" />
                    </div>

                    {/* Categorised columns */}
                    <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
                      {categories.map((cat) => {
                        const Icon = cat.Icon;
                        return (
                          <div key={cat.title}>
                            <p className="mb-2 flex items-center gap-1.5 border-b border-white/5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-brand-300">
                              <Icon className="h-3.5 w-3.5" /> {cat.title}
                            </p>
                            <ul className="space-y-0.5">
                              {cat.items.map((svc) => (
                                <li key={svc.slug}>
                                  <Link
                                    href={`/services/${svc.slug}`}
                                    className="group/sub flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[13px] leading-snug text-slate-300 transition hover:bg-white/5 hover:text-white"
                                  >
                                    <ChevronRight className="h-3 w-3 shrink-0 text-brand-400 opacity-0 transition-all group-hover/sub:opacity-100" />
                                    {svc.title}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={item.id}
                href={item.url}
                className={`group/link font-medium transition ${
                  isActive(item.url) ? 'text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                <span className="relative">
                  {item.label}
                  <span
                    className={`absolute -bottom-1.5 left-0 h-0.5 rounded-full bg-gradient-to-r from-brand-400 to-brand-500 transition-all duration-300 ${
                      isActive(item.url) ? 'w-full' : 'w-0 group-hover/link:w-full'
                    }`}
                  />
                </span>
              </Link>
            ),
          )}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <Link
            href={contact?.url ?? '/contact'}
            className="rounded-lg bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-900/30 transition hover:bg-brand-400"
          >
            {contact?.label ?? 'Contact Us'}
          </Link>
          <NavSearch services={services} />
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <NavSearch services={services} />
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg border border-white/15 p-2 text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <nav className="border-t border-white/10 bg-slate-950/98 px-6 py-4 lg:hidden">
          <ul className="space-y-1">
            {links.map((item) => (
              <li key={item.id}>
                {item.url === '/services' ? (
                  <div>
                    <button
                      type="button"
                      onClick={() => setMobileServicesOpen((v) => !v)}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left font-medium text-slate-200 hover:bg-white/5"
                    >
                      {item.label}
                      <ChevronRight className={`h-4 w-4 transition ${mobileServicesOpen ? 'rotate-90' : ''}`} />
                    </button>
                    {mobileServicesOpen && (
                      <div className="ml-3 space-y-3 border-l border-white/10 py-2 pl-4">
                        {categories.map((cat) => (
                          <div key={cat.title}>
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-300">
                              <cat.Icon className="h-3.5 w-3.5" /> {cat.title}
                            </p>
                            <ul className="mt-1 space-y-1 pl-1">
                              {cat.items.map((svc) => (
                                <li key={svc.slug}>
                                  <Link
                                    href={`/services/${svc.slug}`}
                                    onClick={() => setMobileOpen(false)}
                                    className="block py-1 text-[13px] text-slate-300 hover:text-white"
                                  >
                                    {svc.title}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    href={item.url}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-2.5 font-medium text-slate-200 hover:bg-white/5"
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
            <li className="pt-2">
              <Link
                href={contact?.url ?? '/contact'}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg bg-brand-500 px-4 py-2.5 text-center font-medium text-white"
              >
                {contact?.label ?? 'Contact Us'}
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
