import type { Metadata } from 'next';
import { Check } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { PageBanner } from '@/components/page-banner';
import { Reveal } from '@/components/reveal';
import { CompanyProfileGate } from '@/components/company-profile-gate';
import { getSiteSettings } from '@/lib/cms';
import { env } from '@/lib/env';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Company Profile',
  description:
    'Download the Aesparrow Consulting company profile — our cybersecurity consulting, VAPT, GRC, internal audit and virtual CISO services, approach, and team credentials.',
  alternates: { canonical: `${env.siteUrl}/company-profile` },
  openGraph: { title: 'Aesparrow Company Profile', url: `${env.siteUrl}/company-profile`, type: 'website' },
};

const INSIDE = [
  'Who we are and how we work',
  'ISO/IEC 27001:2022 company certification',
  'Full service catalogue — VAPT, GRC, advisory',
  'Our engagement approach, end to end',
  'Frameworks we work across (OWASP, NIST, CIS, ISO)',
  'Team credentials and contact details',
];

export default async function CompanyProfilePage() {
  const settings = await getSiteSettings();
  const downloadUrl = settings.downloads?.companyProfile ?? '/downloads/aesparrow-company-profile.pdf';

  return (
    <main className="min-h-screen bg-[#0a1a33]">
      <SiteHeader />
      <PageBanner
        title="Company Profile"
        subtitle="Everything about Aesparrow in one document."
        imageUrl="/images/new/banner-security.webp"
      />
      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-2">
        <Reveal direction="right">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">What&rsquo;s inside</h2>
          <p className="mt-4 text-slate-300">
            A concise, accurate overview of Aesparrow Consulting — a practitioner-led cybersecurity consulting,
            VAPT, GRC, internal-audit and virtual-CISO firm. No fluff, no unsupported claims.
          </p>
          <ul className="mt-6 space-y-3">
            {INSIDE.map((i) => (
              <li key={i} className="flex items-start gap-3 text-slate-200">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-400" /> {i}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal direction="left">
          <CompanyProfileGate downloadUrl={downloadUrl} />
        </Reveal>
      </section>
      <SiteFooter />
    </main>
  );
}
