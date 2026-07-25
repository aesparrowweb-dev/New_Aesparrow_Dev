/** Root-level loading UI shown during route transitions / streaming (Next.js). */
export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a1a33]" role="status" aria-label="Loading">
      <div className="flex flex-col items-center gap-4">
        <span className="h-10 w-10 animate-spin rounded-full border-2 border-brand-500/30 border-t-brand-400" />
        <span className="text-sm text-slate-400">Loading…</span>
      </div>
    </div>
  );
}
