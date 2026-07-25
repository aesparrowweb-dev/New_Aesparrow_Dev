'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, X, Send, ShieldCheck, Loader2, Minus } from 'lucide-react';
import { chatEngine, type BotReply, type ChatAction } from '@/lib/chatbot/engine';
import type { QuickReply } from '@/lib/chatbot/knowledge';
import { env } from '@/lib/env';
import { getRecaptchaToken } from '@/lib/recaptcha';
import { whatsappUrl } from '@/lib/lead';
import { DEFAULT_DIAL } from '@/lib/countries';
import { PhoneInput } from '@/components/ui/phone-input';
import { SERVICE_TYPES } from '@/lib/forms';

interface Msg {
  id: string;
  role: 'bot' | 'user';
  text: string;
  quickReplies?: QuickReply[];
  actions?: ChatAction[];
}

const STORE = 'aes_chat_v1';
const uid = () => Math.random().toString(36).slice(2);

/** Analytics — GA4 / GTM / Clarity / Meta compatible (dataLayer push). */
function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; clarity?: (...a: unknown[]) => void };
  try {
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event, ...params });
    if (typeof w.gtag === 'function') w.gtag('event', event, params);
    if (typeof w.clarity === 'function') w.clarity('event', event);
  } catch {
    /* never break UX */
  }
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [capture, setCapture] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Restore session conversation.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORE);
      if (saved) setMessages(JSON.parse(saved));
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify(messages.slice(-40)));
    } catch {
      /* ignore */
    }
  }, [messages]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing, capture, open]);

  function pushBot(reply: BotReply) {
    setMessages((m) => [...m, { id: uid(), role: 'bot', text: reply.text, quickReplies: reply.quickReplies, actions: reply.actions }]);
  }

  function openChat() {
    setOpen(true);
    track('chat_opened');
    if (messages.length === 0) {
      setTyping(true);
      setTimeout(() => {
        setTyping(false);
        pushBot(chatEngine.greeting());
      }, 500);
    }
  }

  async function send(text: string, intent?: string) {
    const clean = text.trim();
    if (!clean) return;
    setMessages((m) => [...m, { id: uid(), role: 'user', text: clean }]);
    setInput('');
    setTyping(true);
    track('chat_message_sent', { intent: intent ?? null });
    const reply = await chatEngine.respond(intent ?? clean);
    // realistic typing delay
    await new Promise((r) => setTimeout(r, 450 + Math.min(900, reply.text.length * 6)));
    setTyping(false);
    pushBot(reply);
    if (reply.actions?.some((a) => a.type === 'link')) track('service_recommended', { query: clean });
  }

  function runAction(a: ChatAction) {
    track('chat_action', { action: a.type });
    switch (a.type) {
      case 'whatsapp':
        track('whatsapp_click', { source: 'chatbot' });
        window.open(whatsappUrl(), '_blank', 'noopener');
        break;
      case 'assessment':
        window.location.href = '/free-assessment';
        break;
      case 'contact':
        window.location.href = '/contact';
        break;
      case 'link':
        if (a.href) window.location.href = a.href;
        break;
      case 'book':
      case 'capture':
        setCapture(true);
        track('lead_capture_opened');
        break;
    }
  }

  return (
    <>
      {/* Launcher */}
      <AnimatePresence>
        {!open && (
          <motion.button
            key="launcher"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={openChat}
            aria-label="Open cybersecurity assistant"
            className="fixed bottom-20 right-4 z-[70] flex items-center gap-2 rounded-full bg-brand-600 px-4 py-3 text-white shadow-xl shadow-brand-600/40 transition hover:bg-brand-500 md:bottom-6 md:right-6 print:hidden"
          >
            <span className="absolute inset-0 animate-ping rounded-full bg-brand-500/40" aria-hidden />
            <MessageSquare className="relative h-6 w-6" />
            <span className="relative hidden text-sm font-semibold sm:inline">Ask our security expert</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="window"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="fixed bottom-0 right-0 z-[70] flex h-[100dvh] w-full flex-col overflow-hidden bg-[#0b1e36] shadow-2xl sm:bottom-6 sm:right-6 sm:h-[600px] sm:max-h-[85vh] sm:w-[400px] sm:rounded-2xl sm:border sm:border-white/10 print:hidden"
            role="dialog"
            aria-label="Cybersecurity assistant"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-brand-700 to-brand-900 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                  <ShieldCheck className="h-5 w-5 text-white" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">Aesparrow Security Assistant</p>
                  <p className="flex items-center gap-1 text-[11px] text-brand-100/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Online · replies instantly
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => setOpen(false)} aria-label="Minimize" className="rounded-lg p-1.5 text-white/80 hover:bg-white/10">
                  <Minus className="h-4 w-4" />
                </button>
                <button onClick={() => setOpen(false)} aria-label="Close" className="rounded-lg p-1.5 text-white/80 hover:bg-white/10">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((m) => (
                <div key={m.id} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                  <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.role === 'user' ? 'rounded-br-sm bg-brand-600 text-white' : 'rounded-bl-sm bg-white/8 text-slate-100'}`}>
                    <p className="whitespace-pre-line">{m.text}</p>
                    {m.actions && m.actions.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {m.actions.map((a, i) => (
                          <button
                            key={i}
                            onClick={() => runAction(a)}
                            className="rounded-lg bg-brand-500/20 px-2.5 py-1.5 text-xs font-medium text-brand-100 ring-1 ring-brand-400/30 transition hover:bg-brand-500/30"
                          >
                            {a.label}
                          </button>
                        ))}
                      </div>
                    )}
                    {m.quickReplies && m.quickReplies.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {m.quickReplies.map((q) => (
                          <button
                            key={q.intent}
                            onClick={() => send(q.label, q.intent)}
                            className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-slate-200 transition hover:border-brand-400/50 hover:text-white"
                          >
                            {q.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {typing && (
                <div className="flex justify-start">
                  <div className="flex gap-1 rounded-2xl rounded-bl-sm bg-white/8 px-4 py-3">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${i * 120}ms` }} />
                    ))}
                  </div>
                </div>
              )}

              {capture && <CaptureForm onDone={(msg) => { setCapture(false); pushBot({ text: msg }); track('lead_captured', { source: 'chatbot' }); }} onCancel={() => setCapture(false)} />}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => { e.preventDefault(); send(input); }}
              className="flex items-center gap-2 border-t border-white/10 bg-slate-950/40 px-3 py-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about VAPT, ISO 27001, SOC 2…"
                className="min-w-0 flex-1 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-400 focus:outline-none"
                aria-label="Type your message"
              />
              <button type="submit" aria-label="Send" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white transition hover:bg-brand-500">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Inline lead-capture form rendered inside the chat thread. */
function CaptureForm({ onDone, onCancel }: { onDone: (msg: string) => void; onCancel: () => void }) {
  const [v, setV] = useState({ name: '', company: '', email: '', countryCode: DEFAULT_DIAL, phone: '', service: '', notes: '' });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: string, val: string) => setV((p) => ({ ...p, [k]: val }));
  const field = 'w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-brand-400 focus:outline-none';

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (v.name.trim().length < 2) return setError('Please enter your name');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return setError('Enter a valid business email');
    setError(null);
    setSending(true);
    try {
      const captchaToken = await getRecaptchaToken('contact');
      const res = await fetch(`${env.browserApiUrl}/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: v.name.trim(),
          email: v.email.trim(),
          company: v.company.trim() || undefined,
          countryCode: v.phone.trim() ? v.countryCode : undefined,
          phone: v.phone.trim() || undefined,
          subject: v.service || 'Chatbot enquiry',
          message: `${v.notes.trim() || 'Requested a consultation via the chatbot.'}`,
          source: 'chatbot',
          captchaToken,
        }),
      });
      if (!res.ok) throw new Error('Could not submit. Please try again.');
      onDone('Thanks — a senior consultant will reach out within one business day. Anything else I can help with in the meantime?');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-2 rounded-2xl border border-white/10 bg-white/5 p-3">
      <p className="text-xs font-semibold text-white">Share a few details</p>
      <input className={field} placeholder="Full name *" value={v.name} onChange={(e) => set('name', e.target.value)} />
      <input className={field} placeholder="Company" value={v.company} onChange={(e) => set('company', e.target.value)} />
      <input className={field} type="email" placeholder="Business email *" value={v.email} onChange={(e) => set('email', e.target.value)} />
      <PhoneInput countryCode={v.countryCode} phone={v.phone} onCountry={(c) => set('countryCode', c)} onPhone={(p) => set('phone', p)} roundedClass="rounded-lg" compact placeholder="Phone" />
      <select className={`${field} cursor-pointer [&>option]:bg-slate-900`} value={v.service} onChange={(e) => set('service', e.target.value)}>
        <option value="">Service interested in…</option>
        {SERVICE_TYPES.map((s) => (<option key={s} value={s}>{s}</option>))}
      </select>
      <textarea className={`${field} min-h-[54px]`} placeholder="Anything else? (optional)" value={v.notes} onChange={(e) => set('notes', e.target.value)} />
      {error && <p className="text-[11px] text-rose-400">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={sending} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-500 disabled:opacity-60">
          {sending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}{sending ? 'Sending…' : 'Submit'}
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg px-3 py-2 text-xs text-slate-400 hover:text-white">Cancel</button>
      </div>
    </form>
  );
}
