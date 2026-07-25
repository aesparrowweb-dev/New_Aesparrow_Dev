'use client';

import { useEffect, useRef } from 'react';

const V2_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY;

interface GrecaptchaV2 {
  render: (el: HTMLElement, opts: { sitekey: string; callback: (t: string) => void; 'expired-callback'?: () => void }) => number;
  reset: (id?: number) => void;
}
declare global {
  interface Window {
    grecaptchaV2?: GrecaptchaV2;
    onRecaptchaV2Load?: () => void;
  }
}

/**
 * Optional reCAPTCHA v2 (checkbox) fallback. Rendered only when the backend asks
 * for a challenge after a low invisible-v3 score, and only when a v2 site key is
 * configured. Loaded on its own `grecaptchaV2` namespace so it never collides
 * with the invisible v3 script used elsewhere on the site.
 */
export function RecaptchaV2({ onToken }: { onToken: (token: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const rendered = useRef(false);

  useEffect(() => {
    if (!V2_SITE_KEY || rendered.current) return;

    const doRender = () => {
      if (rendered.current || !ref.current || !window.grecaptchaV2) return;
      window.grecaptchaV2.render(ref.current, {
        sitekey: V2_SITE_KEY!,
        callback: (t: string) => onToken(t),
      });
      rendered.current = true;
    };

    if (window.grecaptchaV2) {
      doRender();
      return;
    }
    window.onRecaptchaV2Load = doRender;
    if (!document.getElementById('recaptcha-v2-script')) {
      const s = document.createElement('script');
      s.id = 'recaptcha-v2-script';
      s.src = 'https://www.google.com/recaptcha/api.js?onload=onRecaptchaV2Load&render=explicit';
      s.async = true;
      s.defer = true;
      document.head.appendChild(s);
    }
  }, [onToken]);

  if (!V2_SITE_KEY) {
    return (
      <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">
        Additional verification is required, but no reCAPTCHA v2 key is configured. Set
        <code className="mx-1">NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY</code> to enable the challenge.
      </p>
    );
  }
  return <div ref={ref} className="flex justify-center" />;
}
