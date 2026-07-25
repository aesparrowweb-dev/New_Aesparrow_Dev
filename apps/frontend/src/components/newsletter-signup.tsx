'use client';

import { useState } from 'react';
import { subscribeNewsletter } from '@/lib/forms';
import { trackNewsletterSignup } from '@/lib/marketing/track';

export function NewsletterSignup() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState('loading');
    try {
      await subscribeNewsletter(email);
      trackNewsletterSignup({ email });
      setState('done');
      setEmail('');
    } catch {
      setState('error');
    }
  }

  if (state === 'done') {
    return <p className="text-sm text-emerald-300">Thanks for subscribing!</p>;
  }

  return (
    <form onSubmit={onSubmit} className="flex gap-2">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-400 focus:outline-none"
      />
      <button
        type="submit"
        disabled={state === 'loading'}
        className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-400 disabled:opacity-60"
      >
        {state === 'loading' ? '…' : 'Subscribe'}
      </button>
    </form>
  );
}
