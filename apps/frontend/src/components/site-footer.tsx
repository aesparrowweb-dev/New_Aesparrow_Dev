import Link from 'next/link';
import Image from 'next/image';
import { Facebook, Instagram, Linkedin, Twitter, Phone, Mail, MapPin, Globe } from 'lucide-react';
import { getMenu, getSiteSettings } from '@/lib/cms';
import { CtaSection } from '@/components/cta-section';
import { ScrollToTop } from '@/components/scroll-to-top';

const SOCIAL_ICONS: Record<string, typeof Facebook> = {
  facebook: Facebook,
  instagram: Instagram,
  linkedin: Linkedin,
  twitter: Twitter,
  x: Twitter,
};

// Fallbacks so the footer always renders complete, even if the CMS is unreachable.
const FALLBACK_COMPANY = [
  { id: 'f-home', label: 'Home', url: '/' },
  { id: 'f-careers', label: 'Careers', url: '/career' },
  { id: 'f-contact', label: 'Contact Us', url: '/contact' },
  { id: 'f-profile', label: 'Company Profile', url: '/company-profile' },
  { id: 'f-privacy', label: 'Privacy Policy', url: '/privacy-policy' },
  { id: 'f-terms', label: 'Terms & Conditions', url: '/terms' },
  { id: 'f-cookies', label: 'Cookie Policy', url: '/cookie-policy' },
];
const FALLBACK_EASY_LINKS = [
  { id: 'e-consulting', label: 'Cybersecurity Consulting Services', url: '/services/cybersecurity-consulting-services' },
  { id: 'e-vapt', label: 'VAPT Services', url: '/services/vapt-services' },
  { id: 'e-grc', label: 'GRC Services', url: '/services/governance-risk-and-compliance' },
  { id: 'e-other', label: 'Other Services', url: '/services/other-services' },
];
const FALLBACK_SOCIAL = [
  { label: 'Facebook', url: 'https://www.facebook.com/' },
  { label: 'Instagram', url: 'https://www.instagram.com/' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/' },
  { label: 'Twitter / X', url: 'https://x.com/' },
];
const FALLBACK_CONTACT = {
  phone: '+91 7597705225',
  email: 'info@aesparrow.com',
  address: 'B. 3, S. 3, Near Ridhi Sidhi 8, Old Abadi, Sri Ganganagar, Rajasthan- 335001',
};

/**
 * Footer matching the legacy Aesparrow design: CTA band, then a dark-navy
 * 5-column footer — logo + social · Company · Easy Links · Need Help · Address —
 * with a left-aligned copyright bar and a floating scroll-to-top button.
 */
export async function SiteFooter() {
  const [menu, settings] = await Promise.all([getMenu('footer'), getSiteSettings()]);
  const year = new Date().getFullYear();

  const menuCompany = menu.items.filter((i) => !i.url.startsWith('/services/'));
  const menuEasy = menu.items.filter((i) => i.url.startsWith('/services/'));
  const companyLinks = menuCompany.length > 0 ? menuCompany : FALLBACK_COMPANY;
  const easyLinks = menuEasy.length > 0 ? menuEasy : FALLBACK_EASY_LINKS;
  const social = settings.social && settings.social.length > 0 ? settings.social : FALLBACK_SOCIAL;
  const contact = {
    phone: settings.contact?.phone ?? FALLBACK_CONTACT.phone,
    email: settings.contact?.email ?? FALLBACK_CONTACT.email,
    address: settings.contact?.address ?? FALLBACK_CONTACT.address,
  };

  return (
    <>
      <CtaSection />
      <footer className="bg-[#081327]">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1.2fr_1fr_1.3fr]">
          {/* Logo + social */}
          <div>
            <Link href="/" className="inline-block">
              <Image
                src="/images/logo.png"
                alt="Aesparrow Consulting"
                width={210}
                height={75}
                className="h-16 w-auto"
              />
            </Link>
            <ul className="mt-6 flex gap-3">
              {social.map((s) => {
                const key = s.label.toLowerCase().split(/[\s/]/)[0];
                const Icon = SOCIAL_ICONS[key] ?? Globe;
                return (
                  <li key={s.url + s.label}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-white/80 text-white transition hover:border-brand-400 hover:text-brand-300"
                    >
                      <Icon className="h-5 w-5" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Company */}
          <nav>
            <p className="text-xl font-bold text-white">Company</p>
            <ul className="mt-5 space-y-3 text-[15px]">
              {companyLinks.map((item) => (
                <li key={item.id}>
                  <Link href={item.url} className="text-slate-200 transition hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Easy Links (services) */}
          <nav>
            <p className="text-xl font-bold text-white">Easy Links</p>
            <ul className="mt-5 space-y-3 text-[15px]">
              {easyLinks.map((item) => (
                <li key={item.id}>
                  <Link href={item.url} className="text-slate-200 transition hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Need Help */}
          <div>
            <p className="text-xl font-bold text-white">Need Help</p>
            <ul className="mt-5 space-y-3 text-[15px] text-slate-200">
              <li>
                <a
                  href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-3 transition hover:text-white"
                >
                  <Phone className="h-4 w-4 shrink-0" />
                  {contact.phone}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center gap-3 transition hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  {contact.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Address */}
          <div>
            <p className="text-xl font-bold text-white">Address</p>
            <p className="mt-5 flex items-start gap-3 text-[15px] leading-relaxed text-slate-200">
              <MapPin className="mt-1 h-4 w-4 shrink-0" />
              {contact.address}
            </p>
          </div>
        </div>

        <div className="border-t border-white/10">
          <p className="mx-auto max-w-7xl px-6 py-6 text-[15px] text-slate-300">
            ©{year} Aesparrow. All Rights Reserved
          </p>
        </div>
      </footer>
      <ScrollToTop />
    </>
  );
}
