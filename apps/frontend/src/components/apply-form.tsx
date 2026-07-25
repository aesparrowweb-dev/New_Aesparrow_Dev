'use client';

import { useState } from 'react';
import { Loader2, CheckCircle2, Upload } from 'lucide-react';
import { env } from '@/lib/env';
import { DEFAULT_DIAL, validatePhone } from '@/lib/countries';
import { PhoneInput } from '@/components/ui/phone-input';

const field =
  'w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/25';

const NOTICE = ['Immediate', '15 days', '30 days', '60 days', '90 days'];

/**
 * Enhanced job application form. Captures the full candidate profile; the extra
 * fields (LinkedIn, experience, CTC, notice period, etc.) are composed into the
 * cover letter so everything is stored and visible to HR in the admin portal
 * without any backend schema change. Submits multipart (name/email/phone/
 * coverLetter/cv) to the existing apply endpoint.
 */
export function ApplyForm({ slug }: { slug: string }) {
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [cvName, setCvName] = useState('');
  const [cc, setCc] = useState(DEFAULT_DIAL);
  const [v, setV] = useState({
    name: '', email: '', phone: '', location: '', linkedin: '', portfolio: '',
    experience: '', company: '', currentCtc: '', expectedCtc: '', notice: '', preferredLocation: '', coverLetter: '',
  });
  const set = (k: string, val: string) => setV((p) => ({ ...p, [k]: val }));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const cv = form.get('cv') as File | null;

    if (v.name.trim().length < 2) return setError('Please enter your full name');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return setError('Enter a valid email');
    const phoneErr = validatePhone(cc, v.phone);
    if (phoneErr) return setError(phoneErr);
    if (!cv || cv.size === 0) return setError('Please attach your resume (PDF)');

    // Compose the structured extras into the cover letter (stored + HR-visible).
    const details = [
      v.location && `Current location: ${v.location}`,
      v.preferredLocation && `Preferred location: ${v.preferredLocation}`,
      v.experience && `Experience: ${v.experience} years`,
      v.company && `Current company: ${v.company}`,
      v.notice && `Notice period: ${v.notice}`,
      v.currentCtc && `Current CTC: ${v.currentCtc}`,
      v.expectedCtc && `Expected CTC: ${v.expectedCtc}`,
      v.linkedin && `LinkedIn: ${v.linkedin}`,
      v.portfolio && `Portfolio/GitHub: ${v.portfolio}`,
    ].filter(Boolean);
    const coverLetter = [v.coverLetter.trim(), details.length ? `\n\n— Candidate details —\n${details.join('\n')}` : '']
      .filter(Boolean).join('');

    const payload = new FormData();
    payload.append('name', v.name.trim());
    payload.append('email', v.email.trim());
    if (v.phone.trim()) payload.append('phone', `${cc} ${v.phone.trim()}`.trim());
    if (coverLetter) payload.append('coverLetter', coverLetter);
    payload.append('cv', cv);

    setState('loading');
    try {
      const res = await fetch(`${env.browserApiUrl}/careers/${encodeURIComponent(slug)}/apply`, { method: 'POST', body: payload });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { message?: string | string[] };
        const msg = Array.isArray(data.message) ? data.message.join(', ') : data.message;
        throw new Error(msg ?? 'Submission failed.');
      }
      setState('done');
    } catch (err) {
      setError((err as Error).message);
      setState('idle');
    }
  }

  if (state === 'done') {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-6 text-emerald-200">
        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0" />
        <p>Application received — thank you! You&rsquo;ll get a confirmation email shortly, and our team will be in touch if there&rsquo;s a fit.</p>
      </div>
    );
  }

  return (
    <form id="apply" onSubmit={onSubmit} className="space-y-4 scroll-mt-24" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <input className={field} placeholder="Full name *" value={v.name} onChange={(e) => set('name', e.target.value)} />
        <input className={field} type="email" placeholder="Email *" value={v.email} onChange={(e) => set('email', e.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <PhoneInput countryCode={cc} phone={v.phone} onCountry={setCc} onPhone={(p) => set('phone', p)} roundedClass="rounded-lg" compact placeholder="Phone" />
        <input className={field} placeholder="Current location" value={v.location} onChange={(e) => set('location', e.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <input className={field} placeholder="LinkedIn profile URL" value={v.linkedin} onChange={(e) => set('linkedin', e.target.value)} />
        <input className={field} placeholder="Portfolio / GitHub (optional)" value={v.portfolio} onChange={(e) => set('portfolio', e.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <input className={field} type="number" min="0" placeholder="Years of experience" value={v.experience} onChange={(e) => set('experience', e.target.value)} />
        <input className={field} placeholder="Current company" value={v.company} onChange={(e) => set('company', e.target.value)} />
        <select className={`${field} cursor-pointer [&>option]:bg-slate-900`} value={v.notice} onChange={(e) => set('notice', e.target.value)}>
          <option value="">Notice period</option>
          {NOTICE.map((n) => (<option key={n} value={n}>{n}</option>))}
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <input className={field} placeholder="Current CTC (optional)" value={v.currentCtc} onChange={(e) => set('currentCtc', e.target.value)} />
        <input className={field} placeholder="Expected CTC (optional)" value={v.expectedCtc} onChange={(e) => set('expectedCtc', e.target.value)} />
        <input className={field} placeholder="Preferred location" value={v.preferredLocation} onChange={(e) => set('preferredLocation', e.target.value)} />
      </div>
      <textarea className={`${field} min-h-[110px]`} placeholder="Cover letter (optional)" value={v.coverLetter} onChange={(e) => set('coverLetter', e.target.value)} />

      <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-white/20 bg-white/5 px-4 py-3 text-sm text-slate-300 hover:border-brand-400/50">
        <Upload className="h-4 w-4 text-brand-300" />
        <span>{cvName || 'Upload your resume (PDF) *'}</span>
        <input type="file" name="cv" accept="application/pdf" className="hidden" onChange={(e) => setCvName(e.target.files?.[0]?.name ?? '')} />
      </label>

      {error && <p className="text-sm text-rose-400">{error}</p>}

      <button type="submit" disabled={state === 'loading'} className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-7 py-3 font-semibold text-white transition hover:bg-brand-400 disabled:opacity-60">
        {state === 'loading' && <Loader2 className="h-4 w-4 animate-spin" />}
        {state === 'loading' ? 'Submitting…' : 'Submit application'}
      </button>
      <p className="text-xs text-slate-500">We only use your details for recruitment. A confirmation email is sent on submission.</p>
    </form>
  );
}
