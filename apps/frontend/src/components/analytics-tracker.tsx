'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { env } from '@/lib/env';

/** Anonymous, first-party session id (no PII) persisted for the browser session. */
function getSessionId(): string {
  const KEY = 'aes_sid';
  try {
    let sid = sessionStorage.getItem(KEY);
    if (!sid) {
      sid =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : Math.random().toString(36).slice(2) + Date.now().toString(36);
      sessionStorage.setItem(KEY, sid);
    }
    return sid;
  } catch {
    return 'anon';
  }
}

function detectDevice(): string {
  if (typeof navigator === 'undefined') return 'unknown';
  const ua = navigator.userAgent;
  if (/Mobi|Android|iPhone/i.test(ua)) return 'mobile';
  if (/iPad|Tablet/i.test(ua)) return 'tablet';
  return 'desktop';
}

/**
 * First-party page-view tracker. Reports each navigation to the API so the admin
 * usage dashboard (active users, top pages, devices) has data — without any
 * third-party tracker or cookies. `keepalive` lets the beacon survive unloads.
 */
export function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    const body = JSON.stringify({
      path: pathname,
      sessionId: getSessionId(),
      referrer: document.referrer || undefined,
      device: detectDevice(),
    });
    fetch(`${env.browserApiUrl}/analytics/pageview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => undefined);
  }, [pathname]);

  return null;
}
