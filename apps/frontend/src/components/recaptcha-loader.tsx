'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { loadRecaptcha, recaptchaEnabled } from '@/lib/recaptcha';

/**
 * Activates Google reCAPTCHA v3 across the PUBLIC website (loads the script +
 * shows the badge so protection is ready for every form) — but never on the
 * admin portal (/admin), which has its own cookie-authenticated flow.
 */
export function RecaptchaLoader() {
  const pathname = usePathname();
  useEffect(() => {
    if (!recaptchaEnabled) return;
    if (pathname?.startsWith('/admin')) return;
    void loadRecaptcha();
  }, [pathname]);
  return null;
}
