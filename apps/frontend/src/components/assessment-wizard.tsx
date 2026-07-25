'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowLeft, Loader2, ShieldCheck, Globe, Smartphone, Server, Cloud, Code, Crosshair, Check } from 'lucide-react';
import { env } from '@/lib/env';
import { getRecaptchaToken } from '@/lib/recaptcha';
import { LeadSuccessModal } from '@/components/lead/success-modal';
import { trackEvent } from '@/lib/lead';
import { DEFAULT_DIAL, validatePhone } from '@/lib/countries';
import { PhoneInput } from '@/components/ui/phone-input';

const TARGETS = [
  { key: 'web', label: 'Web Application', icon: Globe },
  { key: 'api', label: 'API / Backend', icon: Code },
  { key: 'mobile', label: 'Mobile App', icon: Smartphone },
  { key: 'network', label: 'Network / Infrastructure', icon: Server },
  { key: 'cloud', label: 'Cloud (AWS/Azure/GCP)', icon: Cloud },
  { key: 'redteam', label: 'Red Team / Adversary Sim', icon: Crosshair },
];
const SCALES = ['1 application / small scope', '2–5 applications', '6–15 applications', 'Large / enterprise estate', 'Not sure yet'];
const DRIVERS = ['ISO 27001', 'SOC 2', 'PCI DSS', 'Customer / contract requirement', 'Proactive security', 'Just exploring'];

export function AssessmentWizard() {
  const [step, setStep] = useState(0);
  const [targets, setTargets] = useState<string[]>([]);
  const [scale, setScale] = useState('');
  const [driver, setDriver] = useState('');
  const [contact, setContact] = useState({ name: '', email: '', countryCode: DEFAULT_DIAL, phone: '', company: '' });
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleTarget = (k: string) =>
    setTargets((t) => (t.includes(k) ? t.filter((x) => x !== k) : [...t, k]));

  const canNext =
    (step === 0 && targets.length > 0) || (step === 1 && scale) || (step === 2 && driver) || step === 3;

  async function submit() {
    setError(null);
    if (contact.name.trim().length < 2) return setError('Please enter your name');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact.email)) return setError('Enter a valid work email');
    const phoneErr = validatePhone(contact.countryCode, contact.phone);
    if (phoneErr) return setError(phoneErr);
    setSending(true);
    try {
      const captchaToken = await getRecaptchaToken('contact');
      const targetLabels = TARGETS.filter((t) => targets.includes(t.key)).map((t) => t.label).join(', ');
      const message = `Free assessment request\n• Targets: ${targetLabels}\n• Scale: ${scale}\n• Compliance driver: ${driver}`;
      const res = await fetch(`${env.browserApiUrl}/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contact.name.trim(),
          email: contact.email.trim(),
          countryCode: contact.phone.trim() ? contact.countryCode : undefined,
          phone: contact.phone.trim() || undefined,
          company: contact.company.trim() || undefined,
          subject: `Free Assessment — ${targetLabels || 'General'}`,
          message,
          source: 'free_assessment',
          captchaToken,
        }),
      });
      if (!res.ok) throw new Error('Submission failed. Please try again.');
      trackEvent('contact_form_submit', { form: 'assessment_wizard', targets: targetLabels });
      setDone(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSending(false);
    }
  }

  const field =
    'w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30';
  const pct = ((step + 1) / 4) * 100;

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-xs text-slate-400">
          <span>Step {step + 1} of 4</span>
          <span>{Math.round(pct)}%</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <motion.div className="h-full rounded-full bg-brand-500" animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
          {step === 0 && (
            <div>
              <h3 className="text-lg font-bold text-white">What would you like assessed?</h3>
              <p className="mt-1 text-sm text-slate-400">Select all that apply.</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {TARGETS.map((t) => {
                  const Icon = t.icon;
                  const on = targets.includes(t.key);
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => toggleTarget(t.key)}
                      className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${on ? 'border-brand-400 bg-brand-500/15 text-white' : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20'}`}
                    >
                      <Icon className="h-5 w-5 shrink-0 text-brand-300" />
                      <span className="text-sm font-medium">{t.label}</span>
                      {on && <Check className="ml-auto h-4 w-4 text-brand-300" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h3 className="text-lg font-bold text-white">Roughly what scale?</h3>
              <div className="mt-5 space-y-2">
                {SCALES.map((s) => (
                  <button key={s} type="button" onClick={() => setScale(s)} className={`w-full rounded-xl border p-3.5 text-left text-sm transition ${scale === s ? 'border-brand-400 bg-brand-500/15 text-white' : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h3 className="text-lg font-bold text-white">What&rsquo;s driving this?</h3>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {DRIVERS.map((d) => (
                  <button key={d} type="button" onClick={() => setDriver(d)} className={`rounded-xl border p-3.5 text-left text-sm transition ${driver === d ? 'border-brand-400 bg-brand-500/15 text-white' : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20'}`}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h3 className="text-lg font-bold text-white">Where should we send your scope &amp; quote?</h3>
              <p className="mt-1 text-sm text-slate-400">A senior practitioner replies within one business day — no obligation.</p>
              <div className="mt-5 space-y-3">
                <input className={field} placeholder="Full name *" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} />
                <input className={field} type="email" placeholder="Work email *" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <PhoneInput countryCode={contact.countryCode} phone={contact.phone} onCountry={(c) => setContact({ ...contact, countryCode: c })} onPhone={(p) => setContact({ ...contact, phone: p })} roundedClass="rounded-lg" compact placeholder="Phone (optional)" />
                  <input className={field} placeholder="Company (optional)" value={contact.company} onChange={(e) => setContact({ ...contact, company: e.target.value })} />
                </div>
              </div>
              {error && <p className="mt-2 text-xs text-rose-400">{error}</p>}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Nav */}
      <div className="mt-7 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-400 transition hover:text-white disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        {step < 3 ? (
          <button
            type="button"
            onClick={() => canNext && setStep((s) => s + 1)}
            disabled={!canNext}
            className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:opacity-50"
          >
            Continue <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={sending}
            className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:opacity-60"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
            {sending ? 'Sending…' : 'Get my free scope & quote'}
          </button>
        )}
      </div>

      <LeadSuccessModal open={done} onClose={() => setDone(false)} variant="landing" service="free assessment" />
    </div>
  );
}
