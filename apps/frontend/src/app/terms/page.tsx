import type { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { getSiteSettings } from '@/lib/cms';
import { env } from '@/lib/env';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description:
    'The terms governing your use of the Aesparrow Consulting website and the scope of our cybersecurity consulting, VAPT, and GRC advisory services.',
  alternates: { canonical: `${env.siteUrl}/terms` },
};

/** Terms of use governing the website and the engagement of Aesparrow's advisory services. */
export default async function TermsPage() {
  const settings = await getSiteSettings();
  const email = settings.contact?.email ?? 'info@aesparrow.com';

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-brand-950">
      <SiteHeader />
      <article className="mx-auto max-w-3xl px-6 pb-24 pt-12 text-slate-300">
        <h1 className="text-4xl font-bold tracking-tight text-white">Terms &amp; Conditions</h1>
        <p className="mt-3 text-sm text-slate-400">Last updated: {new Date().getFullYear()}</p>

        <section className="mt-8 space-y-4">
          <h2 className="pt-4 text-xl font-semibold text-white">1. Acceptance of Terms</h2>
          <p>
            By accessing or using the website of{' '}
            <strong className="text-white">Aesparrow Consulting Pvt. Ltd.</strong> (&ldquo;Aesparrow&rdquo;,
            &ldquo;we&rdquo;, &ldquo;us&rdquo;), you agree to be bound by these Terms &amp; Conditions and our
            Privacy Policy. If you do not agree, please do not use this website.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">2. Nature of Our Services</h2>
          <p>
            Aesparrow is an independent cybersecurity consulting firm providing vulnerability assessment
            and penetration testing (VAPT), security advisory, governance, risk and compliance (GRC)
            consulting, virtual CISO, internal audit, and readiness/gap-assessment services. Aesparrow is
            <strong className="text-white"> not a certification body, accreditation authority, or an
            attestation/audit firm</strong>. Where our work relates to standards such as ISO 27001, SOC 2,
            PCI DSS, HIPAA, GDPR, or DPDPA, we provide advisory, readiness, gap-assessment, implementation
            support, and remediation guidance only. Any certification, attestation, or audit opinion is
            issued solely by the relevant accredited certification or audit body, not by Aesparrow.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">3. No Guarantee of Absolute Security</h2>
          <p>
            Cybersecurity assessments identify risks known at the time of testing within the agreed scope.
            No assessment can guarantee that a system is free of all vulnerabilities or immune to future
            attacks. Deliverables are advisory in nature; implementation of recommendations and ongoing
            security remain the responsibility of the client.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">4. Website Content &amp; Intellectual Property</h2>
          <p>
            All content on this website — including text, graphics, logos, and downloadable resources — is
            the property of Aesparrow or its licensors and is protected by applicable intellectual property
            laws. You may view and download material for personal, non-commercial reference only. You may not
            reproduce, republish, or redistribute content without prior written consent.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">5. Acceptable Use</h2>
          <p>
            You agree not to use this website to transmit malicious code, attempt unauthorised access, scrape
            content at scale, or engage in any activity that disrupts or degrades the website or its
            infrastructure. Testing of Aesparrow systems is prohibited without an explicit written engagement.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">6. Scope of Engagements</h2>
          <p>
            Any professional engagement is governed by a separate signed proposal, statement of work, or
            master services agreement that defines scope, deliverables, timelines, authorisation, and
            commercial terms. Information on this website is for general guidance and does not constitute a
            binding offer or professional advice for a specific situation.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">7. Third-Party Links</h2>
          <p>
            This website may link to third-party sites. We are not responsible for the content, policies, or
            practices of those sites and provide such links for convenience only.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">8. Limitation of Liability</h2>
          <p>
            To the maximum extent permitted by law, Aesparrow shall not be liable for any indirect,
            incidental, or consequential damages arising from your use of this website. Liability arising
            from professional engagements is limited as set out in the applicable engagement agreement.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">9. Governing Law</h2>
          <p>
            These terms are governed by the laws of India, and any disputes shall be subject to the exclusive
            jurisdiction of the courts of Rajasthan, India.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">10. Changes to These Terms</h2>
          <p>
            We may update these Terms &amp; Conditions from time to time. Continued use of the website after
            changes are posted constitutes acceptance of the revised terms.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">11. Contact</h2>
          <p>
            Questions about these terms can be sent to{' '}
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
