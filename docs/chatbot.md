# Aesparrow Chatbot — Architecture & How to Add AI

The chatbot deliberately separates the **UI** from the **conversation engine**, so
you can upgrade to an LLM/RAG backend without touching the widget.

## Files
- `apps/frontend/src/lib/chatbot/knowledge.ts` — structured knowledge base
  (services, FAQs, quick actions, welcome). Guardrail-compliant answers only.
- `apps/frontend/src/lib/chatbot/engine.ts` — the `ChatEngine` interface + the
  default `RuleEngine` (offline, keyword/intent based). Exports `chatEngine`.
- `apps/frontend/src/components/chatbot/chat-widget.tsx` — the floating widget,
  message thread, quick replies, typing indicator, inline lead capture.
- Mounted lazily (no SSR) via `components/lead/lead-layer.tsx`.

## The contract the UI depends on
```ts
interface BotReply { text: string; quickReplies?: QuickReply[]; actions?: ChatAction[]; }
interface ChatEngine {
  greeting(): BotReply;
  respond(input: string): Promise<BotReply>;
}
```
The widget calls `chatEngine.greeting()` on open and `chatEngine.respond(text)` for
every message/chip. As long as a new engine returns `BotReply`, the UI is unchanged.

## Swapping in an LLM (OpenAI / Azure OpenAI / Anthropic Claude / local)
1. **Add a backend route** (recommended — never expose API keys in the browser):
   e.g. NestJS `POST /api/v1/chat` that takes `{ messages }`, calls the LLM with a
   system prompt built from `knowledge.ts` (or a RAG retriever over your content),
   enforces the guardrails, and returns `{ text, actions?, quickReplies? }`.
2. **Implement `ChatEngine`** in the frontend that calls that route:
```ts
export class LlmEngine implements ChatEngine {
  greeting() { return new RuleEngine().greeting(); }
  async respond(input: string): Promise<BotReply> {
    const r = await fetch(`${env.browserApiUrl}/chat`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input }),
    });
    return (await r.json()) as BotReply;
  }
}
```
3. **Swap the export** at the bottom of `engine.ts`:
   `export const chatEngine: ChatEngine = new LlmEngine();`

### System-prompt guardrails to pass to any LLM
- Aesparrow is a consulting / VAPT / GRC / advisory firm — **not** a certification
  body, **not** CERT-In empanelled, **not** CREST accredited, **not** a PCI QSA.
- Certification/attestation is always issued by an independent accredited body.
- No legal advice; no guaranteed-security claims. Prefer routing to a consultant.
- Always end toward a conversion action (service page, free assessment, WhatsApp, book).

## RAG option
Index the service pages + blog content (from the CMS/API) into a vector store,
retrieve top-k chunks per query, and pass them to the LLM as context. The
`respond()` contract stays identical.

## Lead capture & routing
The inline capture form posts to the existing `POST /api/v1/leads` (same endpoint
as every other form) with a reCAPTCHA v3 token, so leads are stored and email
notifications are sent by the existing backend. `subject` carries the service and
the message notes the chatbot source.

## Analytics events (dataLayer / GA4 / GTM / Clarity / Meta)
`chat_opened`, `chat_message_sent`, `service_recommended`, `chat_action`,
`lead_capture_opened`, `lead_captured`, `whatsapp_click`.
