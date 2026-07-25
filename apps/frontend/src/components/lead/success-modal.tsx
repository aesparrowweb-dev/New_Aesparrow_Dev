'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircle2, Download, CalendarClock } from 'lucide-react';
import { Modal } from './modal';
import { WhatsAppButton, CallButton } from './cta';
import { trackEvent } from '@/lib/lead';

/**
 * Post-submission thank-you experience shown after any lead form.
 * `variant="contact"` = standard contact confirmation.
 * `variant="landing"` = conversion-focused (download profile / book / schedule).
 */
export function LeadSuccessModal({
  open,
  onClose,
  variant = 'contact',
  service,
}: {
  open: boolean;
  onClose: () => void;
  variant?: 'contact' | 'landing';
  service?: string;
}) {
  const waMessage =
    variant === 'landing' && service
      ? `Hello Aesparrow Team, I just requested a ${service} assessment on your website. Please share the next steps.`
      : undefined;

  return (
    <Modal open={open} onClose={onClose} name={`success_${variant}`} label="Enquiry received" maxWidth="max-w-lg">
      <div className="px-6 pb-7 pt-9 text-center">
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.05 }}
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 ring-4 ring-emerald-500/20"
        >
          <CheckCircle2 className="h-9 w-9 text-emerald-400" />
        </motion.div>

        <h2 className="mt-5 text-2xl font-bold text-white">
          {variant === 'landing' ? 'Request received — thank you!' : 'Thank you for contacting Aesparrow!'}
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-300">
          {variant === 'landing'
            ? `Our cybersecurity experts have received your ${service ?? 'assessment'} request. We'll review it and reach out within one business day with next steps and a free consultation.`
            : "Our cybersecurity experts have received your enquiry. We'll review your request and get back to you within one business day. For urgent assistance, connect with us directly on WhatsApp or call us."}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <WhatsAppButton message={waMessage} source={`success_${variant}`} />
          <CallButton source={`success_${variant}`} />
        </div>

        {variant === 'landing' && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <a
              href="/company-profile.pdf"
              onClick={() => trackEvent('cta_click', { source: 'success_landing', action: 'download_profile' })}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
            >
              <Download className="h-4 w-4" /> Company Profile
            </a>
            <Link
              href="/contact"
              onClick={() => trackEvent('book_consultation_click', { source: 'success_landing', action: 'schedule_meeting' })}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
            >
              <CalendarClock className="h-4 w-4" /> Schedule a Meeting
            </Link>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-6 text-sm font-medium text-slate-400 underline-offset-4 hover:text-white hover:underline"
        >
          Continue Browsing
        </button>
      </div>
    </Modal>
  );
}
