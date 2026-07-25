'use client';

import Link from 'next/link';
import { MessageCircle, Phone, FileText } from 'lucide-react';
import { whatsappUrl, telUrl, trackEvent } from '@/lib/lead';

/**
 * Mobile-only sticky bottom bar: WhatsApp · Call · Get Quote. Fixed to the
 * viewport bottom, safe-area aware, and hidden on desktop (the floating widget
 * covers that). Adds bottom padding to the page via a spacer so it never
 * obstructs footer content.
 */
export function MobileCtaBar() {
  return (
    <>
      <div className="h-16 md:hidden" aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-white/10 bg-[#0b1e36]/95 backdrop-blur md:hidden print:hidden">
        <a
          href={whatsappUrl()}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('whatsapp_click', { source: 'mobile_bar' })}
          className="flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-medium text-white"
        >
          <MessageCircle className="h-5 w-5 text-[#25D366]" /> WhatsApp
        </a>
        <a
          href={telUrl}
          onClick={() => trackEvent('call_click', { source: 'mobile_bar' })}
          className="flex flex-col items-center justify-center gap-0.5 border-x border-white/10 py-2.5 text-[11px] font-medium text-white"
        >
          <Phone className="h-5 w-5 text-brand-300" /> Call
        </a>
        <Link
          href="/contact"
          onClick={() => trackEvent('cta_click', { source: 'mobile_bar', action: 'get_quote' })}
          className="flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-medium text-white"
        >
          <FileText className="h-5 w-5 text-emerald-400" /> Get Quote
        </Link>
      </div>
    </>
  );
}
