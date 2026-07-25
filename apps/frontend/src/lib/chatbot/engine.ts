/**
 * Conversation engine — deliberately decoupled from the chat UI.
 *
 * The UI only depends on the `ChatEngine` interface and the `BotReply` shape.
 * Today it is fulfilled by `RuleEngine` (a fast, offline, guardrail-safe
 * knowledge-base engine). Tomorrow you can implement `ChatEngine` with an LLM
 * (OpenAI / Azure OpenAI / Anthropic Claude / a local model) or a RAG pipeline
 * — see docs/chatbot.md — and swap it in without changing the widget.
 */
import { SERVICES, FAQS, QUICK_ACTIONS, WELCOME, type QuickReply } from './knowledge';

export type ChatActionType = 'link' | 'whatsapp' | 'book' | 'contact' | 'capture' | 'assessment';

export interface ChatAction {
  type: ChatActionType;
  label: string;
  href?: string;
}

export interface BotReply {
  text: string;
  quickReplies?: QuickReply[];
  actions?: ChatAction[];
}

export interface ChatEngine {
  greeting(): BotReply;
  respond(input: string): Promise<BotReply>;
}

const byIntent = new Map(SERVICES.map((s) => [s.intent, s]));

function chips(intents: string[]): QuickReply[] {
  return intents
    .map((intent) => {
      const svc = byIntent.get(intent);
      if (svc) return { label: svc.title, intent };
      const specials: Record<string, string> = {
        'free-assessment': 'Free Assessment',
        book: 'Book Consultation',
        contact: 'Contact Expert',
        pricing: 'Pricing',
        capture: 'Get a quote',
      };
      return specials[intent] ? { label: specials[intent], intent } : null;
    })
    .filter((c): c is QuickReply => c !== null);
}

/** Standard conversion actions offered alongside most answers. */
function serviceActions(href?: string): ChatAction[] {
  const a: ChatAction[] = [];
  if (href) a.push({ type: 'link', label: 'View service page', href });
  a.push({ type: 'assessment', label: 'Free assessment' });
  a.push({ type: 'whatsapp', label: 'Chat on WhatsApp' });
  a.push({ type: 'book', label: 'Book a call' });
  return a;
}

export class RuleEngine implements ChatEngine {
  greeting(): BotReply {
    return { text: WELCOME, quickReplies: QUICK_ACTIONS };
  }

  async respond(input: string): Promise<BotReply> {
    const raw = input.trim();
    const text = raw.toLowerCase();

    // 1) Direct intents from quick-reply chips / known keys.
    if (text === 'book' || /book|consult|call me|schedule|meeting/.test(text)) {
      return {
        text: 'Great — let’s get you booked with a senior consultant. I can take a few quick details so the right expert reaches out within one business day, or you can jump straight to WhatsApp.',
        actions: [
          { type: 'capture', label: 'Share my details' },
          { type: 'whatsapp', label: 'Chat on WhatsApp' },
          { type: 'contact', label: 'Open contact page' },
        ],
      };
    }
    if (text === 'contact' || /contact expert|talk to (a )?human|speak to someone/.test(text)) {
      return {
        text: 'I’ll connect you with our team. You can share your details here, message us on WhatsApp, or open the contact page — whichever is easiest.',
        actions: [
          { type: 'capture', label: 'Share my details' },
          { type: 'whatsapp', label: 'Chat on WhatsApp' },
          { type: 'contact', label: 'Open contact page' },
        ],
      };
    }
    if (text === 'free-assessment' || /free assessment|scope estimator|estimate|free scan/.test(text)) {
      return {
        text: 'Our free assessment takes about 60 seconds — pick what you want tested and a senior practitioner sends an indicative scope and quote. Want to start it, or share your details here?',
        actions: [
          { type: 'assessment', label: 'Start free assessment' },
          { type: 'capture', label: 'Share my details' },
        ],
      };
    }
    if (text === 'faq-what-is-vapt') return this.faqReply('what is vapt');
    if (text === 'faq-pricing') return this.faqReply('pricing');

    // 2) Service intents (chip id or matched by title/keywords).
    const svc = byIntent.get(text) ?? SERVICES.find((s) => text.includes(s.intent) || s.title.toLowerCase().includes(text) || text.includes(s.title.toLowerCase()));
    if (svc && raw.length <= 40) {
      return {
        text: svc.answer,
        actions: serviceActions(svc.href),
        quickReplies: svc.followUps ? chips(svc.followUps) : undefined,
      };
    }

    // 3) Keyword search over services + FAQs (free text).
    const svcHit = SERVICES.find((s) =>
      [s.intent.replace(/-/g, ' '), s.title.toLowerCase()].some((k) => text.includes(k)) ||
      s.title.toLowerCase().split(' ').some((w) => w.length > 3 && text.includes(w)),
    );
    const faqHit = this.matchFaq(text);
    if (faqHit && (!svcHit || faqHit.score >= 2)) return this.faqReplyEntry(faqHit.entry);
    if (svcHit) {
      return {
        text: svcHit.answer,
        actions: serviceActions(svcHit.href),
        quickReplies: svcHit.followUps ? chips(svcHit.followUps) : undefined,
      };
    }
    if (faqHit) return this.faqReplyEntry(faqHit.entry);

    // 4) Fallback — never a dead end; always route to a human/action.
    return {
      text: "I want to point you to the right thing. I can help with VAPT (web, API, mobile, network), cloud and red team, or compliance like ISO 27001, SOC 2, HIPAA, PCI DSS and DPDP. Pick one below, or I can connect you with a consultant.",
      quickReplies: QUICK_ACTIONS.slice(0, 8),
      actions: [
        { type: 'capture', label: 'Talk to a consultant' },
        { type: 'whatsapp', label: 'Chat on WhatsApp' },
      ],
    };
  }

  private matchFaq(text: string): { entry: (typeof FAQS)[number]; score: number } | null {
    let best: { entry: (typeof FAQS)[number]; score: number } | null = null;
    for (const entry of FAQS) {
      let score = 0;
      for (const kw of entry.keywords) if (text.includes(kw)) score += kw.split(' ').length;
      if (score > 0 && (!best || score > best.score)) best = { entry, score };
    }
    return best;
  }

  private faqReplyEntry(entry: (typeof FAQS)[number]): BotReply {
    return {
      text: entry.answer,
      quickReplies: entry.followUps ? chips(entry.followUps) : undefined,
      actions: [
        { type: 'assessment', label: 'Free assessment' },
        { type: 'whatsapp', label: 'WhatsApp' },
        { type: 'book', label: 'Book a call' },
      ],
    };
  }

  private faqReply(keyword: string): BotReply {
    const entry = FAQS.find((f) => f.keywords.some((k) => k.includes(keyword)));
    return entry ? this.faqReplyEntry(entry) : this.fallback();
  }

  private fallback(): BotReply {
    return { text: 'Let me connect you with our team.', actions: [{ type: 'capture', label: 'Share my details' }] };
  }
}

/** The engine the widget uses today. Swap this for an LLM engine later. */
export const chatEngine: ChatEngine = new RuleEngine();
