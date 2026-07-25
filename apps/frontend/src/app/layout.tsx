import type { Metadata } from 'next';
import './globals.css';
import { env } from '@/lib/env';
import { LeadLayer } from '@/components/lead/lead-layer';
import { AnalyticsTracker } from '@/components/analytics-tracker';
import { RecaptchaLoader } from '@/components/recaptcha-loader';
import { MarketingScripts } from '@/components/marketing/marketing-scripts';
import { ConsentBanner } from '@/components/marketing/consent-banner';
import { organizationLd, websiteLd, jsonLdScript } from '@/lib/seo/jsonld';

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: {
    default: 'Aesparrow Consulting — Cybersecurity, VAPT & Compliance Experts',
    template: '%s · Aesparrow Consulting',
  },
  description:
    'Aesparrow Consulting is a practitioner-led cybersecurity firm offering penetration testing (VAPT), security advisory, and ISO 27001 / SOC 2 compliance — helping businesses find and fix real risks before attackers do.',
  keywords: [
    'cybersecurity consulting',
    'penetration testing',
    'VAPT',
    'vulnerability assessment',
    'ISO 27001',
    'SOC 2',
    'GRC',
    'security audit',
    'incident response',
    'cloud security',
  ],
  authors: [{ name: 'Aesparrow Consulting Pvt. Ltd.' }],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'Aesparrow Consulting',
    title: 'Aesparrow Consulting — Cybersecurity, VAPT & Compliance Experts',
    description:
      'Practitioner-led penetration testing, security advisory, and ISO 27001 / SOC 2 compliance for businesses that want to grow securely.',
    url: env.siteUrl,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Aesparrow Consulting — Cybersecurity, VAPT & Compliance',
    description: 'Penetration testing, security advisory, and compliance from practitioners who have done the work.',
  },
  robots: { index: true, follow: true },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    other: {
      ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
        ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
        : {}),
      ...(process.env.NEXT_PUBLIC_FB_DOMAIN_VERIFICATION
        ? { 'facebook-domain-verification': process.env.NEXT_PUBLIC_FB_DOMAIN_VERIFICATION }
        : {}),
    },
  },
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }, { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' }],
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <MarketingScripts />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteLd) }} />
        {children}
        <AnalyticsTracker />
        <RecaptchaLoader />
        <ConsentBanner />
        <LeadLayer />
      </body>
    </html>
  );
}
