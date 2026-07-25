'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { login } from '@/lib/admin/auth';
import { apiErrorMessage, apiErrorCode } from '@/lib/admin/api';
import { getRecaptchaToken } from '@/lib/recaptcha';
import { useAuth } from '@/components/admin/providers';
import { RecaptchaV2 } from '@/components/admin/recaptcha-v2';

export default function AdminLoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [needV2, setNeedV2] = useState(false);
  const [needMfa, setNeedMfa] = useState(false);
  const [mfaToken, setMfaToken] = useState('');

  async function doLogin(captchaV2Token?: string) {
    if (loading) return; // prevent duplicate submissions
    setError(null);
    setLoading(true);
    try {
      // Always fetch a fresh reCAPTCHA v3 token at submit time.
      const captchaToken = await getRecaptchaToken('login');
      const user = await login(email, password, captchaToken, captchaV2Token, mfaToken || undefined);
      setUser(user);
      router.replace('/admin');
    } catch (err) {
      const code = apiErrorCode(err);
      if (code === 'CAPTCHA_CHALLENGE') setNeedV2(true);
      if (code === 'MFA_REQUIRED') setNeedMfa(true);
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    void doLogin();
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="Aesparrow Consulting" className="h-10 w-auto" />
          <span className="text-sm font-medium text-slate-500">Admin Portal</span>
        </div>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-10 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
                aria-pressed={showPw}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {needMfa && (
            <div>
              <label htmlFor="mfa" className="mb-1 block text-sm font-medium text-slate-700">
                Authenticator code
              </label>
              <input
                id="mfa"
                name="mfa"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="6-digit code"
                value={mfaToken}
                onChange={(e) => setMfaToken(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 tracking-widest focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              />
              <p className="mt-1 text-xs text-slate-500">Enter the code from your authenticator app, or a recovery code.</p>
            </div>
          )}

          {needV2 && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="mb-2 text-sm text-slate-600">Please confirm you are human to continue.</p>
              <RecaptchaV2 onToken={(t) => void doLogin(t)} />
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-admin-primary py-2.5 font-medium text-white transition hover:bg-admin-primaryDark disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}
