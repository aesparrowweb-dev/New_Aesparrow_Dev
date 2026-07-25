import type { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { getSiteSettings } from '@/lib/cms';
import { env } from '@/lib/env';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Aesparrow Consulting collects, uses, and protects your personal data.',
  alternates: { canonical: `${env.siteUrl}/privacy-policy` },
};

/** Full privacy policy, ported verbatim from the legacy site's Terms of Services page. */
export default async function PrivacyPolicyPage() {
  const settings = await getSiteSettings();
  const email = settings.contact?.email ?? 'info@aesparrow.com';

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-brand-950">
      <SiteHeader />
      <article className="mx-auto max-w-3xl px-6 pb-24 pt-12 text-slate-300">
        <h1 className="text-4xl font-bold tracking-tight text-white">Privacy Policy</h1>

        <section className="mt-8 space-y-4">
          <h2 className="pt-4 text-xl font-semibold text-white">Introduction</h2>
          <p>
            At <strong className="text-white">AESPARROW CONSULTING PVT LTD</strong>, we are committed to
            protecting the privacy and confidentiality of personal information collected from our
            clients, employees, partners, and other stakeholders. This Privacy Policy outlines our
            practices for collecting, using, disclosing, and safeguarding personal information in the
            context of delivering cybersecurity, compliance, and risk management services.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">Collection and Use of Personal Information</h2>
          <p>
            We collect personal information from clients and partners to provide our cybersecurity,
            risk assessment, and compliance services. This information may include, but is not limited
            to:
          </p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Full name and contact details</li>
            <li>Organization name and designation</li>
            <li>Educational and professional qualifications</li>
            <li>Employment and service history</li>
            <li>Business requirements and technical infrastructure details</li>
          </ul>
          <p>We may use this information for the following purposes:</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>To communicate with clients about projects, services, and updates</li>
            <li>To deliver, manage, and support our cybersecurity solutions</li>
            <li>To ensure compliance with applicable laws, standards, and contractual obligations</li>
            <li>To improve and tailor our services based on client needs and feedback</li>
          </ul>
          <p>
            We collect and use personal information only for the purposes outlined above and obtain
            consent before collection or use, except where permitted or required by law.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">Disclosure of Personal Information</h2>
          <p>
            We may disclose personal information to regulatory authorities, law enforcement agencies,
            or trusted partners when necessary to:
          </p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Comply with legal or regulatory obligations</li>
            <li>Fulfill our contractual commitments</li>
            <li>Support audits, investigations, or compliance processes</li>
          </ul>
          <p>
            <strong className="text-white">We do not sell, rent, or trade personal information.</strong>
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">Security of Personal Information</h2>
          <p>
            We implement robust security measures — including administrative, technical, and physical
            safeguards — to protect personal data from unauthorized access, misuse, or disclosure. Our
            internal policies ensure that employees and third-party partners adhere strictly to privacy
            and data security protocols.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">Retention of Personal Information</h2>
          <p>
            We retain personal data only as long as necessary to fulfill the purposes it was collected
            for, or as required by applicable laws and regulations. Once the data is no longer needed,
            we ensure secure deletion or anonymization.
          </p>

          <h2 className="pt-4 text-xl font-semibold text-white">
            Access to and Correction of Personal Information
          </h2>
          <p>
            Individuals and organizations have the right to access their personal information held by
            us and request corrections or updates where applicable. To make such a request, please
            contact our Data Protection Officer at:
          </p>
          <p>
            📧{' '}
            <a href={`mailto:${email}`} className="text-brand-300 hover:text-brand-200">
              {email}
            </a>
          </p>
          <p>Requests will be addressed promptly and in accordance with relevant data protection laws.</p>

          <h2 className="pt-4 text-xl font-semibold text-white">Changes to This Policy</h2>
          <p>
            We may periodically update this Privacy Policy to reflect changes in legal requirements or
            our internal data handling practices. The latest version will always be available on our
            official website. We encourage you to review it regularly.
          </p>
        </section>
      </article>
      <SiteFooter />
    </main>
  );
}
