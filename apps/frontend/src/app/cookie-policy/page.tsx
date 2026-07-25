import type { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { getSiteSettings } from '@/lib/cms';
import { env } from '@/lib/env';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description:
    'How Aesparrow Consulting uses cookies and similar technologies on this website, and how you can control them.',
  alternates: { canonical: `${env.siteUrl}/cookie-policy` },
};

/** Cookie policy — supports DPDPA / GDPR-style transparency requirements. */
export default async function CookiePolicyPage() {
  const settings = await getSiteSettings();
  const email = settings.contact?.email ?? 'info@aesparrow.com';

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-brand-950">
      <SiteHeader />
      <article className="mx-auto max-w-3xl px-6 pb-24 pt-12 text-slate-300">
        <h1 className="text-4xl font-bold tracking-tight text-white">Cookie Policy</h1>
        <p className="mt-3 text-sm text-slate-400">Last updated: {new Date().getFullYear()}</p>

        <section className="mt-8 space-y-4">
          <h2 className="pt-4 text-xl font-semibold text-white">What Are Cookies?</h2>
          <p>
            Cookies are small text files placed on your device when you visit a website. They help the
            website function, remember your preferences, and understand how the site is used. Similar
            technologies such as local storage and pixels serve comparable purposes.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">How We Use Cookies</h2>
          <p>We use cookies on this website for the following purposes:</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>
              <strong className="text-white">Strictly necessary</strong> — session, security, and admin
              authentication cookies (for the CMS/Admin Portal) that are required for the site to work.
            </li>
            <li>
              <strong className="text-white">Analytics</strong> — first-party, privacy-respecting usage
              measurement (anonymous, hashed session identifiers with no personal data) so we can improve
              content and performance.
            </li>
            <li>
              <strong className="text-white">Functional</strong> — remembering choices such as form inputs
              and preferences to improve your experience.
            </li>
          </ul>
          <p>
            We do not sell your personal data, and we do not use cookies to build advertising profiles.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">Third-Party Cookies</h2>
          <p>
            If we embed third-party tools (for example, tag management, maps, or video), those providers may
            set their own cookies governed by their respective policies. We keep such integrations to a
            minimum and load them only where they add value.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">Managing Your Preferences</h2>
          <p>
            Most browsers let you block or delete cookies through their settings. Blocking strictly necessary
            cookies may affect how parts of the website function. You can also use your browser&rsquo;s private
            / incognito mode to limit persistent cookies.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">Changes to This Policy</h2>
          <p>
            We may update this Cookie Policy as our practices or applicable regulations change. The
            &ldquo;last updated&rdquo; date above reflects the most recent revision.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">Contact</h2>
          <p>
            For questions about our use of cookies, contact{' '}
            <a href={`mailto:${email}`} className="text-brand-300 underline">
              {email}
            </a>
            .
          </p>
        </section>
      </article>
      <SiteFooter />
    </main>
  );
}
