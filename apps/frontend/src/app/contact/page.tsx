import type { Metadata } from 'next';
import { Mail, Phone, MapPin } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { ContactForm } from '@/components/contact-form';
import { PageBanner } from '@/components/page-banner';
import { Reveal } from '@/components/reveal';
import { getSiteSettings } from '@/lib/cms';
import { env } from '@/lib/env';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Talk to Aesparrow Consulting about penetration testing, compliance, audit, and security advisory. Book a free assessment.',
  alternates: { canonical: `${env.siteUrl}/contact` },
  openGraph: {
    title: 'Contact Aesparrow Consulting',
    description: 'Book a free cybersecurity assessment with our team.',
    url: `${env.siteUrl}/contact`,
  },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const contact = settings.contact ?? {};

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-brand-950">
      <SiteHeader />

      <PageBanner title="Contact Us" imageUrl="/images/contact/contact-banner.jpg" />

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-12 lg:grid-cols-2">
        <Reveal direction="right">
          <h2 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            Let’s talk about your security.
          </h2>
          <p className="mt-4 max-w-md text-slate-300">
            Tell us what you’re working on and we’ll reply within one business day. No sales pressure
            and no scripted pitch — just a straight conversation with the practitioners who’d do the
            work.
          </p>

          <ul className="mt-8 space-y-4 text-slate-300">
            {contact.email && (
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-brand-400" />
                <a href={`mailto:${contact.email}`} className="hover:text-white">
                  {contact.email}
                </a>
              </li>
            )}
            {contact.phone && (
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-brand-400" />
                <span>{contact.phone}</span>
              </li>
            )}
            {contact.address && (
              <li className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-brand-400" />
                <span>{contact.address}</span>
              </li>
            )}
          </ul>
        </Reveal>

        <Reveal direction="left" delay={0.1}>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
            <ContactForm />
          </div>
        </Reveal>
      </section>

      {/* Office location map — ported from the legacy contact page */}
      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="overflow-hidden rounded-2xl border border-white/10">
          <iframe
            title="Aesparrow Consulting office location"
            src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3457.5332079075606!2d73.8485639750062!3d29.935337923732927!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMjnCsDU2JzA3LjIiTiA3M8KwNTEnMDQuMSJF!5e0!3m2!1sen!2sin!4v1750933237328!5m2!1sen!2sin"
            className="h-96 w-full border-0"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
