'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, Phone, Mail, CalendarCheck, FileText, X, Headphones } from 'lucide-react';
import { whatsappUrl, telUrl, mailtoUrl, trackEvent } from '@/lib/lead';

const items = [
  { key: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, color: 'bg-[#25D366]', href: whatsappUrl(), external: true, event: 'whatsapp_click' as const },
  { key: 'call', label: 'Call Now', icon: Phone, color: 'bg-brand-600', href: telUrl, external: false, event: 'call_click' as const },
  { key: 'email', label: 'Email', icon: Mail, color: 'bg-sky-600', href: mailtoUrl, external: false, event: 'email_click' as const },
  { key: 'book', label: 'Book Consultation', icon: CalendarCheck, color: 'bg-emerald-600', href: '/free-assessment', external: false, event: 'book_consultation_click' as const },
  { key: 'form', label: 'Contact Form', icon: FileText, color: 'bg-slate-600', href: '/contact#form', external: false, event: 'cta_click' as const },
];

/**
 * Desktop floating contact widget — an expandable FAB revealing WhatsApp, Call,
 * Email, Book Consultation and Contact-form actions. Hidden on mobile (the
 * sticky bottom bar covers that). Every action fires an analytics event.
 */
export function FloatingWidget() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-6 left-6 z-40 hidden flex-col items-start gap-3 md:flex print:hidden">
      <AnimatePresence>
        {open &&
          items.map((it, i) => {
            const Icon = it.icon;
            const inner = (
              <>
                <span className="rounded-lg bg-slate-900/90 px-3 py-1.5 text-sm font-medium text-white shadow-lg">
                  {it.label}
                </span>
                <span className={`flex h-11 w-11 items-center justify-center rounded-full text-white shadow-lg ${it.color}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </>
            );
            const onClick = () => {
              trackEvent(it.event, { source: 'floating_widget', action: it.key });
              setOpen(false);
            };
            return (
              <motion.div
                key={it.key}
                initial={{ opacity: 0, y: 12, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.9 }}
                transition={{ delay: i * 0.04 }}
                className="flex flex-row-reverse items-center gap-3"
              >
                {it.external ? (
                  <a href={it.href} target="_blank" rel="noopener noreferrer" onClick={onClick} className="flex flex-row-reverse items-center gap-3">
                    {inner}
                  </a>
                ) : (
                  <Link href={it.href} onClick={onClick} className="flex flex-row-reverse items-center gap-3">
                    {inner}
                  </Link>
                )}
              </motion.div>
            );
          })}
      </AnimatePresence>

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close contact options' : 'Open contact options'}
        aria-expanded={open}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-xl shadow-brand-600/40 transition hover:scale-105 hover:bg-brand-500"
      >
        {!open && (
          <span className="absolute inset-0 animate-ping rounded-full bg-brand-500/40" aria-hidden />
        )}
        {open ? <X className="h-6 w-6" /> : <Headphones className="relative h-6 w-6" />}
      </button>
    </div>
  );
}
