'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'aes-consent';

/**
 * Cookie-consent banner wired to Google Consent Mode v2 and the Meta Pixel.
 * Only appears when the admin has set `tracking.consentRequired = true` and the
 * visitor hasn't chosen yet. Accepting grants ad/analytics storage; declining
 * keeps everything denied (the default set in MarketingScripts).
 */
export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const required = typeof window !== 'undefined' && window.__AES_MKT?.consentRequired;
    const stored = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null;
    if (required && !stored) setVisible(true);
    if (stored === 'granted') applyConsent(true);
  }, []);

  function applyConsent(granted: boolean) {
    const g = granted ? 'granted' : 'denied';
    if (typeof window !== 'undefined') {
      window.gtag?.('consent', 'update', {
        ad_storage: g,
        analytics_storage: g,
        ad_user_data: g,
        ad_personalization: g,
      });
      window.fbq?.('consent', granted ? 'grant' : 'revoke');
    }
  }

  function choose(granted: boolean) {
    window.localStorage.setItem(STORAGE_KEY, granted ? 'granted' : 'denied');
    applyConsent(granted);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] border-t border-white/10 bg-slate-950/95 px-4 py-4 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-300">
          We use cookies for analytics and marketing to improve your experience and measure our campaigns. You can accept or decline non-essential cookies.
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => choose(false)}
            className="rounded-lg border border-white/15 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/5"
          >
            Decline
          </button>
          <button
            onClick={() => choose(true)}
            className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-400"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
