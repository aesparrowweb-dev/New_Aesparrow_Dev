import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-slate-950 to-brand-950 px-6 text-center">
      <ShieldCheck className="h-12 w-12 text-brand-400" />
      <p className="mt-6 text-6xl font-bold tracking-tight text-white">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-slate-200">Page not found</h1>
      <p className="mt-3 max-w-md text-slate-400">
        The page you’re looking for doesn’t exist or has moved.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="rounded-lg bg-brand-500 px-6 py-3 font-medium text-white transition hover:bg-brand-400">
          Back to home
        </Link>
        <Link href="/contact" className="rounded-lg border border-white/15 px-6 py-3 font-medium text-slate-200 transition hover:bg-white/5">
          Contact us
        </Link>
      </div>
    </main>
  );
}
