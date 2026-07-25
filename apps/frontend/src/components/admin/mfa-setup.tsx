'use client';

import { useState } from 'react';
import { ShieldCheck, KeyRound, Loader2 } from 'lucide-react';
import { adminApi, apiErrorMessage } from '@/lib/admin/api';

type Step = 'idle' | 'setup' | 'codes';

/** Admin MFA (TOTP) enrollment: setup → verify → recovery codes; plus disable. */
export function MfaSetup() {
  const [step, setStep] = useState<Step>('idle');
  const [secret, setSecret] = useState('');
  const [uri, setUri] = useState('');
  const [token, setToken] = useState('');
  const [codes, setCodes] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function begin() {
    setBusy(true); setError(null);
    try {
      const { data } = await adminApi.post<{ secret: string; otpauthUri: string }>('/auth/mfa/setup');
      setSecret(data.secret); setUri(data.otpauthUri); setStep('setup');
    } catch (e) { setError(apiErrorMessage(e)); } finally { setBusy(false); }
  }
  async function enable() {
    setBusy(true); setError(null);
    try {
      const { data } = await adminApi.post<{ recoveryCodes: string[] }>('/auth/mfa/enable', { token });
      setCodes(data.recoveryCodes); setStep('codes'); setToken('');
    } catch (e) { setError(apiErrorMessage(e)); } finally { setBusy(false); }
  }
  async function disable() {
    setBusy(true); setError(null);
    try {
      await adminApi.post('/auth/mfa/disable', { token });
      setStep('idle'); setToken(''); setSecret(''); setUri('');
    } catch (e) { setError(apiErrorMessage(e)); } finally { setBusy(false); }
  }

  return (
    <div className="max-w-xl rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex items-center gap-2 text-slate-900">
        <ShieldCheck className="h-5 w-5 text-admin-primary" />
        <h2 className="text-lg font-semibold">Two-Factor Authentication (TOTP)</h2>
      </div>
      <p className="mt-1 text-sm text-slate-500">Works with Google Authenticator, Microsoft Authenticator, Authy, and 1Password.</p>
      {error && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}

      {step === 'idle' && (
        <div className="mt-4 flex gap-3">
          <button onClick={begin} disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-admin-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />} Set up MFA
          </button>
        </div>
      )}

      {step === 'setup' && (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-slate-600">Add this key to your authenticator app (manual entry), then enter the 6-digit code to confirm.</p>
          <code className="block break-all rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-800">{secret}</code>
          <a href={uri} className="text-sm text-admin-primary underline">Open in authenticator app</a>
          <input value={token} onChange={(e) => setToken(e.target.value)} inputMode="numeric" placeholder="6-digit code"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 tracking-widest focus:border-brand-500 focus:outline-none" />
          <button onClick={enable} disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-admin-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} Verify &amp; enable
          </button>
        </div>
      )}

      {step === 'codes' && (
        <div className="mt-4 space-y-3">
          <p className="text-sm font-medium text-emerald-700">MFA enabled. Save these recovery codes somewhere safe — each works once.</p>
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-4 font-mono text-sm text-slate-800">
            {codes.map((c) => <span key={c}>{c}</span>)}
          </div>
          <div className="mt-4 border-t border-slate-200 pt-4">
            <p className="text-sm text-slate-600">To disable MFA later, enter a current code:</p>
            <div className="mt-2 flex gap-2">
              <input value={token} onChange={(e) => setToken(e.target.value)} inputMode="numeric" placeholder="6-digit code"
                className="w-40 rounded-lg border border-slate-300 px-3 py-2 tracking-widest focus:outline-none" />
              <button onClick={disable} disabled={busy} className="rounded-lg border border-rose-300 px-4 py-2 text-sm text-rose-600 disabled:opacity-50">Disable</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
