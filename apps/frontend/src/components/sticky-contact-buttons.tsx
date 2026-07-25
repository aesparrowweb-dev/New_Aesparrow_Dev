'use client';

import { Phone, MessageCircle } from 'lucide-react';
import { CONTACT } from '@/lib/lead';

/**
 * Floating Call + WhatsApp buttons (bottom-left, so they never overlap the
 * scroll-to-top button on the right). Reused across service landing pages to
 * lift conversion. Numbers default to the company line but can be overridden.
 */
export function StickyContactButtons({
  phone = CONTACT.phone,
  whatsapp = CONTACT.whatsapp,
  whatsappText = 'Hi Aesparrow, I would like a free security consultation.',
}: {
  phone?: string;
  whatsapp?: string;
  whatsappText?: string;
}) {
  return (
    <div className="fixed bottom-6 left-6 z-40 flex flex-col gap-3 print:hidden">
      <a
        href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(whatsappText)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="group flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-emerald-500/30 transition hover:scale-105 hover:shadow-emerald-500/50"
      >
        <MessageCircle className="h-6 w-6" />
      </a>
      <a
        href={`tel:${phone}`}
        aria-label="Call us"
        className="group flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-600/30 transition hover:scale-105 hover:bg-brand-500 hover:shadow-brand-500/50"
      >
        <Phone className="h-5 w-5" />
      </a>
    </div>
  );
}
