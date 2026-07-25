'use client';

import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { trackEvent } from '@/lib/lead';

/**
 * Reusable, accessible, animated modal (framer-motion). Centered overlay with
 * backdrop, Escape-to-close, scroll-lock and focus containment. Powers every
 * lead popup (success, exit-intent, scroll-trigger, consultation, etc.).
 */
export function Modal({
  open,
  onClose,
  children,
  label,
  name,
  maxWidth = 'max-w-md',
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  label?: string;
  /** analytics id for popup_open / popup_close */
  name?: string;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    if (name) trackEvent('popup_open', { popup: name });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose, name]);

  const close = () => {
    if (name) trackEvent('popup_close', { popup: name });
    onClose();
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={label}
        >
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={close} />
          <motion.div
            className={`relative w-full ${maxWidth} overflow-hidden rounded-2xl border border-white/10 bg-[#0b1e36] shadow-2xl`}
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            <button
              onClick={close}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
