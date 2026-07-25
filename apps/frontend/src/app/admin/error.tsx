'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

/** Admin error boundary (light theme) — catches API/render errors in admin screens. */
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Admin error:', error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <AlertTriangle className="h-10 w-10 text-amber-500" />
      <h1 className="mt-4 text-xl font-semibold text-slate-800">Couldn’t load this screen</h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        The API request failed. Check that the backend is running, then try again.
      </p>
      <button
        onClick={() => reset()}
        className="mt-6 inline-flex items-center gap-2 rounded-md bg-admin-primary px-4 py-2 text-sm font-medium text-white hover:bg-admin-primaryDark"
      >
        <RefreshCw className="h-4 w-4" /> Retry
      </button>
    </div>
  );
}
