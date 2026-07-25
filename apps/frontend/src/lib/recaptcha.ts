'use client';

/**
 * Google reCAPTCHA v3 (invisible) client helper.
 *
 * Set `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` to enable. When unset, `getRecaptchaToken`
 * resolves to `undefined` and the backend treats the check as disabled — so
 * forms work in dev without keys. The script is loaded lazily on first use.
 */

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

interface Grecaptcha {
  ready: (cb: () => void) => void;
  execute: (siteKey: string, opts: { action: string }) => Promise<string>;
}

declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
  }
}

export const recaptchaEnabled = Boolean(SITE_KEY);

/** Eagerly load the reCAPTCHA script (shows the badge, warms it up). */
export function loadRecaptcha(): Promise<void> {
  return loadScript();
}

let scriptPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (typeof window === 'undefined' || !SITE_KEY) return Promise.resolve();
  if (window.grecaptcha) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = `https://www.google.com/recaptcha/api.js?render=${SITE_KEY}`;
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Failed to load reCAPTCHA'));
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/** Returns a fresh reCAPTCHA v3 token for the given action, or undefined if disabled. */
export async function getRecaptchaToken(action: string): Promise<string | undefined> {
  if (!SITE_KEY) return undefined;
  try {
    await loadScript();
    return await new Promise<string>((resolve, reject) => {
      if (!window.grecaptcha) return reject(new Error('reCAPTCHA unavailable'));
      window.grecaptcha.ready(() => {
        window.grecaptcha!.execute(SITE_KEY, { action }).then(resolve).catch(reject);
      });
    });
  } catch {
    return undefined; // fail-open on the client; the server still enforces
  }
}
