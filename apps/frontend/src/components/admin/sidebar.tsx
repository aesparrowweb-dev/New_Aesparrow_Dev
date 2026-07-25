'use client';

import Link from 'next/link';
import {
usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Building2,
  Quote,
  Award,
  HelpCircle,
  BookOpen,
  Newspaper,
  Users,
  Inbox,
  UserCheck,
  Image,
  Menu as MenuIcon,
  Settings,
  UsersRound,
  KeyRound,
  ScrollText,
  ShieldAlert,
  Gift,
  Mail,
  GalleryHorizontalEnd,
  Home,
  BarChart3,
  Handshake,
  Sparkles,
  Info,
  Megaphone,
  Plug,
  Shuffle,
  ShieldCheck,
} from 'lucide-react';

type Item = { href: string; label: string; icon: React.ComponentType<{ className?: string }> };
type Section = { label: string; items: Item[] };

const SECTIONS: Section[] = [
  {
    label: 'Menu',
    items: [{ href: '/admin', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Content',
    items: [
      { href: '/admin/blogs', label: 'Blogs', icon: FileText },
      { href: '/admin/services', label: 'Services', icon: Briefcase },
      { href: '/admin/industries', label: 'Industries', icon: Building2 },
      { href: '/admin/case-studies', label: 'Case Studies', icon: BookOpen },
      { href: '/admin/news', label: 'News & Events', icon: Newspaper },
      { href: '/admin/testimonials', label: 'Testimonials', icon: Quote },
      { href: '/admin/certifications', label: 'Certifications', icon: Award },
      { href: '/admin/faqs', label: 'FAQs', icon: HelpCircle },
      { href: '/admin/team', label: 'Team', icon: Users },
      { href: '/admin/vapt-services', label: 'VAPT Services', icon: ShieldAlert },
      { href: '/admin/offerings', label: 'Offerings', icon: Gift },
    ],
  },
  {
    label: 'Homepage & About',
    items: [
      { href: '/admin/home-services', label: 'Home Services', icon: Home },
      { href: '/admin/project-stats', label: 'Achievements', icon: BarChart3 },
      { href: '/admin/clients', label: 'Clients', icon: Handshake },
      { href: '/admin/about-sections', label: 'About Sections', icon: Info },
      { href: '/admin/why-choose', label: 'Why Choose Us', icon: Sparkles },
    ],
  },
  {
    label: 'Recruitment',
    items: [
      { href: '/admin/careers', label: 'Careers', icon: Briefcase },
      { href: '/admin/applicants', label: 'Applicants', icon: UserCheck },
    ],
  },
  {
    label: 'Engagement',
    items: [
      { href: '/admin/leads', label: 'Leads', icon: Inbox },
      { href: '/admin/newsletter', label: 'Newsletter', icon: Mail },
    ],
  },
  {
    label: 'Marketing & SEO',
    items: [
      { href: '/admin/marketing', label: 'Tracking', icon: Megaphone },
      { href: '/admin/integrations', label: 'Integrations', icon: Plug },
      { href: '/admin/redirects', label: 'Redirects', icon: Shuffle },
    ],
  },
  {
    label: 'System',
    items: [
      { href: '/admin/banners', label: 'Banners', icon: GalleryHorizontalEnd },
      { href: '/admin/media', label: 'Media', icon: Image },
      { href: '/admin/menus', label: 'Menus', icon: MenuIcon },
      { href: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
  {
    label: 'Administration',
    items: [
      { href: '/admin/users', label: 'Users', icon: UsersRound },
      { href: '/admin/security', label: 'Security', icon: ShieldCheck },
      { href: '/admin/roles', label: 'Roles', icon: KeyRound },
      { href: '/admin/audit-logs', label: 'Audit Log', icon: ScrollText },
    ],
  },
];

export function AdminSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 flex-col bg-admin-sidebar">
      <div className="flex h-16 items-center px-6">
        <span className="rounded-md bg-white px-2.5 py-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="Aesparrow Consulting" className="h-7 w-auto" />
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-6">
        {SECTIONS.map((section) => (
          <div key={section.label} className="mt-4">
            <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-admin-sidebarLabel">
              {section.label}
            </p>
            {section.items.map(({ href, label, icon: Icon }) => {
              const active = href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  className={`group mb-0.5 flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition ${
                    active
                      ? 'bg-admin-sidebarHover font-medium text-white'
                      : 'text-admin-sidebarText hover:bg-admin-sidebarHover hover:text-white'
                  }`}
                >
                  <Icon className={`h-[18px] w-[18px] ${active ? 'text-admin-primary' : ''}`} />
                  {label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
}
