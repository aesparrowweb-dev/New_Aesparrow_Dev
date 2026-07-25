'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw } from 'lucide-react';

/**
 * Route-segment error boundary. Catches any error thrown while rendering a page
 * (including an unhandled API/fetch failure) and shows a friendly retry UI
 * instead of a crash. `reset()` re-renders the segment.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Surfaced in the browser console / server logs for diagnosis.
    console.error('Render error:', error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-slate-950 to-brand-950 px-6 text-center">
      <AlertTriangle className="h-12 w-12 text-amber-400" />
      <h1 className="mt-6 text-2xl font-semibold text-white">Something went wrong</h1>
      <p className="mt-3 max-w-md text-slate-400">
        We couldn’t load this page right now — this is usually temporary. Please try again in a
        moment.
      </p>
      <div className="mt-8 flex gap-3">
        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-6 py-3 font-medium text-white transition hover:bg-brand-400"
        >
          <RefreshCw className="h-4 w-4" /> Try again
        </button>
        <Link href="/" className="rounded-lg border border-white/15 px-6 py-3 font-medium text-slate-200 transition hover:bg-white/5">
          Back to home
        </Link>
      </div>
    </main>
  );
}
