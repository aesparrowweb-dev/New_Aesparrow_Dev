import Link from 'next/link';

/**
 * Site-wide call-to-action, matching the legacy design: navy→blue gradient
 * band with three pill buttons, rendered above the footer on every page.
 */
export function CtaSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-[#0a1a33] via-[#0d2a55] to-[#1256d4] py-20 text-center">
      {/* animated cyber accent lines top and bottom */}
      <span className="banner-accent pointer-events-none absolute inset-x-0 top-0 h-0.5" aria-hidden />
      <span className="banner-accent pointer-events-none absolute inset-x-0 bottom-0 h-0.5" aria-hidden />
      <div className="relative mx-auto max-w-3xl px-6">
        <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Let&rsquo;s find the gaps before someone else does.
        </h2>
        <p className="mt-5 text-lg text-slate-200">
          Book a free 30-minute consultation with an Aesparrow practitioner. We&rsquo;ll talk through
          your risks and where to start — no obligation, no sales script.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/contact"
            className="rounded-full bg-[#1d6ff2] px-7 py-3.5 font-semibold text-white shadow-lg transition hover:bg-[#3b82f6]"
          >
            Contact Us
          </Link>
          <Link
            href="/services/cybersecurity-consulting-services"
            className="rounded-full bg-[#16181d] px-7 py-3.5 font-semibold text-white shadow-lg transition hover:bg-black"
          >
            Explore Services
          </Link>
          <Link
            href="/contact"
            className="rounded-full bg-[#1d9e57] px-7 py-3.5 font-semibold text-white shadow-lg transition hover:bg-emerald-500"
          >
            Request Consultation
          </Link>
        </div>
      </div>
    </section>
  );
}
