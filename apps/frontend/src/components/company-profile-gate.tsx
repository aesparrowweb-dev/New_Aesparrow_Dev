'use client';

import { useState } from 'react';
import { Download, FileText, ShieldCheck } from 'lucide-react';
import { LeadForm } from '@/components/lead/lead-form';
import { trackEvent } from '@/lib/lead';

/**
 * Gated Company Profile download: the visitor submits the standard reusable
 * LeadForm (captured as a lead with source 'company_profile'); on success the
 * PDF download is revealed. One form component, one lead pipeline.
 */
export function CompanyProfileGate({ downloadUrl }: { downloadUrl: string }) {
  const [unlocked, setUnlocked] = useState(false);

  if (unlocked) {
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-8 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-emerald-300" />
        <h3 className="mt-3 text-xl font-semibold text-white">Thanks — your download is ready</h3>
        <p className="mt-2 text-sm text-slate-300">We&rsquo;ve also noted your interest and may follow up with helpful resources.</p>
        <a
          href={downloadUrl}
          download
          onClick={() => trackEvent('company_profile_download', { source: 'company_profile' })}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-500 px-7 py-3.5 font-semibold text-white shadow-lg transition hover:bg-brand-400"
        >
          <Download className="h-5 w-5" /> Download Company Profile (PDF)
        </a>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300">
          <FileText className="h-6 w-6" />
        </span>
        <div>
          <h3 className="font-semibold text-white">Get the Aesparrow Company Profile</h3>
          <p className="text-sm text-slate-400">Enter your details and we&rsquo;ll unlock the PDF instantly.</p>
        </div>
      </div>
      <LeadForm variant="compact" source="company_profile" onSuccess={() => setUnlocked(true)} />
    </div>
  );
}
