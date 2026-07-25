'use client';

import { useState, type ReactNode } from 'react';
import { Loader2, ArrowRight } from 'lucide-react';
import { env } from '@/lib/env';
import { getRecaptchaToken } from '@/lib/recaptcha';
import { LeadSuccessModal } from '@/components/lead/success-modal';
import { trackEvent } from '@/lib/lead';
import { SERVICE_TYPES } from '@/lib/forms';
import { DEFAULT_DIAL, validatePhone } from '@/lib/countries';
import { PhoneInput } from '@/components/ui/phone-input';

const COMPANY_SIZES = ['1–10 employees', '11–50', '51–200', '201–1,000', '1,000+'];

interface LeadFormProps {
  /** 'full' = labelled multi-field form (Contact page). 'compact' = sidebar. */
  variant?: 'full' | 'compact';
  /** Pre-selects "Service interested in" (compact hides the dropdown). */
  service?: string;
  /** Analytics source id. */
  source?: string;
  /** Called after a successful submission (e.g. to reveal a gated download). */
  onSuccess?: () => void;
}

type Values = {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  countryCode: string;
  phone: string;
  serviceType: string;
  companySize: string;
  message: string;
};

const fieldBase =
  'w-full border border-white/10 bg-white/5 px-4 py-3 text-[15px] text-slate-100 placeholder:text-slate-500 transition hover:border-white/20 focus:border-brand-400 focus:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-brand-500/30';
const pill = `${fieldBase} rounded-full`;
/** Textarea shares the exact field styling — just a softer, consistent radius + graceful resize. */
const area = `${fieldBase} rounded-2xl resize-y leading-relaxed`;

function Label({ children }: { children: ReactNode }) {
  return (
    <label className="mb-1.5 block text-sm font-semibold text-slate-100">
      {children}
    </label>
  );
}

/**
 * The single, standardized lead form used across the whole site (Contact page,
 * service landing pages, trust pages). One source of truth for fields,
 * validation, country-code phone handling, reCAPTCHA v3 and the success popup.
 */
export function LeadForm({ variant = 'full', service, source = 'lead_form', onSuccess }: LeadFormProps) {
  const compact = variant === 'compact';
  const [v, setV] = useState<Values>({
    firstName: '',
    lastName: '',
    email: '',
    company: '',
    countryCode: DEFAULT_DIAL,
    phone: '',
    serviceType: service ?? '',
    companySize: '',
    message: '',
  });
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const set = (k: keyof Values, val: string) => setV((p) => ({ ...p, [k]: val }));

  function validate(): string | null {
    if (v.firstName.trim().length < 1) return 'Please enter your first name';
    if (!compact && v.lastName.trim().length < 1) return 'Please enter your last name';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return 'Enter a valid business email';
    const phoneErr = validatePhone(v.countryCode, v.phone);
    if (phoneErr) return phoneErr;
    if (!compact && v.message.trim().length < 10) return 'Tell us a bit more (min 10 characters)';
    return null;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) return setError(err);
    setError(null);
    setSending(true);
    try {
      const captchaToken = await getRecaptchaToken('contact');
      const name = `${v.firstName} ${v.lastName}`.trim();
      const subject = v.serviceType || service || 'General enquiry';
      const extra = v.companySize ? `\nCompany size: ${v.companySize}` : '';
      const message = (v.message.trim() || `Enquiry about ${subject}`) + extra;
      const res = await fetch(`${env.browserApiUrl}/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email: v.email.trim(),
          company: v.company.trim() || undefined,
          countryCode: v.phone.trim() ? v.countryCode : undefined,
          phone: v.phone.trim() || undefined,
          subject,
          message,
          source,
          captchaToken,
        }),
      });
      if (!res.ok) throw new Error('Submission failed. Please try again.');
      trackEvent('contact_form_submit', { form: variant, source, service: subject });
      setDone(true);
      onSuccess?.();
    } catch (err2) {
      setError((err2 as Error).message);
    } finally {
      setSending(false);
    }
  }

  // Reusable phone control (country dropdown + number)
  const phoneControl = (
    <PhoneInput
      countryCode={v.countryCode}
      phone={v.phone}
      onCountry={(c) => set('countryCode', c)}
      onPhone={(p) => set('phone', p)}
    />
  );

  if (compact) {
    return (
      <>
        <form onSubmit={submit} className="space-y-3" noValidate>
          <p className="text-sm font-semibold text-white">Get a free consultation</p>
          <input className={pill} placeholder="Full name *" value={v.firstName} onChange={(e) => set('firstName', e.target.value)} />
          <input className={pill} type="email" placeholder="Business email *" value={v.email} onChange={(e) => set('email', e.target.value)} />
          <input className={pill} placeholder="Company (optional)" value={v.company} onChange={(e) => set('company', e.target.value)} />
          {phoneControl}
          <textarea rows={3} className={`${area} min-h-[80px]`} placeholder="Tell us briefly what you need" value={v.message} onChange={(e) => set('message', e.target.value)} />
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <button type="submit" disabled={sending} className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:opacity-60">
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
            {sending ? 'Sending…' : 'Request assessment'}
          </button>
          <p className="text-center text-[11px] text-slate-500">No spam. We reply within one business day.</p>
        </form>
        <LeadSuccessModal open={done} onClose={() => setDone(false)} variant="landing" service={service} />
      </>
    );
  }

  return (
    <>
      <form onSubmit={submit} className="space-y-5" noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label>First Name <span className="text-rose-400">*</span></Label>
            <input className={pill} placeholder="First name" value={v.firstName} onChange={(e) => set('firstName', e.target.value)} />
          </div>
          <div>
            <Label>Last Name <span className="text-rose-400">*</span></Label>
            <input className={pill} placeholder="Last name" value={v.lastName} onChange={(e) => set('lastName', e.target.value)} />
          </div>
        </div>

        <div>
          <Label>Business Email <span className="text-rose-400">*</span></Label>
          <input className={pill} type="email" placeholder="you@company.com" value={v.email} onChange={(e) => set('email', e.target.value)} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label>Company Name</Label>
            <input className={pill} placeholder="Your company" value={v.company} onChange={(e) => set('company', e.target.value)} />
          </div>
          <div>
            <Label>Phone Number</Label>
            {phoneControl}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label>Service Interested In <span className="text-rose-400">*</span></Label>
            <select className={`${pill} cursor-pointer [&>option]:bg-slate-900`} value={v.serviceType} onChange={(e) => set('serviceType', e.target.value)}>
              <option value="">Please select a service</option>
              {SERVICE_TYPES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <Label>Company Size</Label>
            <select className={`${pill} cursor-pointer [&>option]:bg-slate-900`} value={v.companySize} onChange={(e) => set('companySize', e.target.value)}>
              <option value="">Select…</option>
              {COMPANY_SIZES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <Label>Message <span className="text-rose-400">*</span></Label>
          <textarea rows={5} className={`${area} min-h-[130px]`} placeholder="Anything you'd like us to know before we reach out?" value={v.message} onChange={(e) => set('message', e.target.value)} />
        </div>

        {error && <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}

        <button type="submit" disabled={sending} className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-7 py-4 text-base font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-500 disabled:opacity-60">
          {sending && <Loader2 className="h-5 w-5 animate-spin" />}
          {sending ? 'Sending…' : 'Send message'}
        </button>
        <p className="text-center text-xs text-slate-500">Protected by reCAPTCHA · We reply within one business day.</p>
      </form>
      <LeadSuccessModal open={done} onClose={() => setDone(false)} variant="contact" />
    </>
  );
}
