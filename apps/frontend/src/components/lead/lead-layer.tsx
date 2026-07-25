'use client';

import dynamic from 'next/dynamic';

import { FloatingWidget } from './floating-widget';
import { MobileCtaBar } from './mobile-cta-bar';
import { PopupManager } from './popup-manager';

// Lazy-load the chatbot bundle after hydration so it never blocks first paint.
const ChatWidget = dynamic(() => import('@/components/chatbot/chat-widget').then((m) => m.ChatWidget), {
  ssr: false,
});

/**
 * Single mount point for the site-wide lead-generation layer:
 * desktop floating contact widget, mobile sticky CTA bar, and the
 * exit-intent / scroll-trigger popup manager. Added once in the root layout.
 */
export function LeadLayer() {
  return (
    <>
      <FloatingWidget />
      <MobileCtaBar />
      <PopupManager />
      <ChatWidget />
    </>
  );
}
