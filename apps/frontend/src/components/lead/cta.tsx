'use client';

import Link from 'next/link';
import { MessageCircle, Phone, Mail, CalendarCheck } from 'lucide-react';
import { CONTACT, whatsappUrl, telUrl, mailtoUrl, trackEvent } from '@/lib/lead';

const base = 'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition';

export function WhatsAppButton({
  message,
  label = 'Chat on WhatsApp',
  source = 'cta',
  className = '',
}: {
  message?: string;
  label?: string;
  source?: string;
  className?: string;
}) {
  return (
    <a
      href={whatsappUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackEvent('whatsapp_click', { source })}
      className={`${base} bg-[#25D366] text-white hover:bg-[#1ebe5b] ${className}`}
    >
      <MessageCircle className="h-4 w-4" /> {label}
    </a>
  );
}

export function CallButton({
  label = 'Call Our Expert',
  source = 'cta',
  className = '',
}: {
  label?: string;
  source?: string;
  className?: string;
}) {
  return (
    <a
      href={telUrl}
      onClick={() => trackEvent('call_click', { source })}
      className={`${base} bg-brand-600 text-white hover:bg-brand-500 ${className}`}
    >
      <Phone className="h-4 w-4" /> {label}
    </a>
  );
}

export function EmailButton({ label = 'Email Us', source = 'cta', className = '' }: { label?: string; source?: string; className?: string }) {
  return (
    <a href={mailtoUrl} onClick={() => trackEvent('email_click', { source })} className={`${base} bg-white/10 text-white hover:bg-white/20 ${className}`}>
      <Mail className="h-4 w-4" /> {label}
    </a>
  );
}

export function BookConsultationButton({
  label = 'Book Free Consultation',
  source = 'cta',
  className = '',
}: {
  label?: string;
  source?: string;
  className?: string;
}) {
  return (
    <Link
      href="/contact"
      onClick={() => trackEvent('book_consultation_click', { source })}
      className={`${base} bg-brand-600 text-white hover:bg-brand-500 ${className}`}
    >
      <CalendarCheck className="h-4 w-4" /> {label}
    </Link>
  );
}

export { CONTACT };
