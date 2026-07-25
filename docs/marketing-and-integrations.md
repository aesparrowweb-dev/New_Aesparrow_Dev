# Marketing, SEO/AEO/GEO & Integrations

This document describes the growth/marketing foundation built into the platform:
technical SEO, answer-engine and generative-engine optimisation (AEO/GEO), ad-platform
conversion tracking (Google Ads, Meta Ads), and the CRM/ERP integration seam (Odoo).
Everything is **config-driven and fail-soft** — the site runs unchanged with nothing
configured, and each capability turns on when you fill in its settings/keys.

---

## 1. What ships today

### SEO (organic search)

- **Structured data (JSON-LD)** — reusable builders in `apps/frontend/src/lib/seo/jsonld.ts`:
  `Organization` + `ProfessionalService`, `WebSite` (with Sitelinks SearchAction),
  `Service` + `OfferCatalog`, `BreadcrumbList`, `FAQPage`, `Article`. Organization and
  WebSite are emitted site-wide from the root layout; page builders are available for the
  rest. One shared NAP (name/address/phone) source of truth: `lib/seo/site-info.ts`.
- **Per-page metadata** — title/description/canonical/OpenGraph/Twitter, driven by stored
  `meta_*` fields on content.
- **Sitemap** — dynamic `app/sitemap.ts` (blogs, services + sub-services, industries,
  case studies, news, jobs), ISR-refreshed.
- **robots.txt** — `app/robots.ts`, allows content, disallows `/admin` + `/api`, points at
  the sitemap.
- **Search Console / Bing / Meta domain verification** — via
  `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION`,
  `NEXT_PUBLIC_FB_DOMAIN_VERIFICATION`.
- **Redirects manager** — admin-managed 301/302s (`/admin/redirects`) applied at the edge by
  `middleware.ts`, so URL changes never lose ranking signal.

### AEO / GEO (answer engines & LLMs)

- **`/llms.txt`** (`app/llms.txt/route.ts`) — the emerging convention that gives ChatGPT,
  Perplexity, Claude, Google AI Overviews, etc. a concise, accurate, citable map of the
  company, services, and contact details.
- **AI-crawler policy** in `robots.ts` — explicitly welcomes `GPTBot`, `OAI-SearchBot`,
  `PerplexityBot`, `ClaudeBot`, `Google-Extended`, `CCBot`, `meta-externalagent`, and more
  (flip any to `disallow` to opt out).
- **FAQ / Q&A structured data** (`faqPageLd`) — the format answer engines lift directly.
- Consistent entity data (NAP + `sameAs` + `knowsAbout`) so models attribute the brand
  correctly.

### Ad platforms (paid acquisition)

- **Tag injection** (`components/marketing/marketing-scripts.tsx`) — Google Tag Manager, GA4,
  Google Ads, and Meta Pixel, all configured from **Admin → Marketing → Tracking** (no deploy).
- **Google Consent Mode v2 + cookie banner** (`components/marketing/consent-banner.tsx`) —
  tags default to *denied* until the visitor consents (toggle with "Require cookie consent").
- **Client conversion events** (`lib/marketing/track.ts`) — `Lead`, `Contact`,
  `CompleteRegistration`, `ViewContent` fired from the contact form and newsletter, fanning
  out to dataLayer + Google Ads + Meta Pixel.
- **Server-side conversions** — the backend also reports every lead/sign-up via **Meta
  Conversions API** and **GA4 Measurement Protocol**, de-duplicated with the browser event by
  a shared `eventId`. This survives ad-blockers and iOS limits and materially improves match
  quality and ROAS.

### CRM / ERP (Odoo)

- **Odoo full-ERP seam** (`modules/integrations/odoo.service.ts`) — website leads are pushed
  into `crm.lead`; a generic `execute(model, method, args)` reaches any Odoo model
  (`res.partner`, `sale.order`, `account.move`, `project.task`…) so invoicing, projects, and
  marketing automation layer on without re-plumbing auth.
- **Generic webhooks** (`modules/integrations/webhook.service.ts`) — relay every conversion as
  JSON to Zapier / Make / n8n / an Odoo automation for anything not covered by a dedicated
  provider.
- All of this is orchestrated by `ConversionService`, injected into leads + newsletter (and
  ready for job applications). Every provider is fail-soft: a CRM/ad outage never blocks or
  slows a public form.

---

## 2. Setup checklist

1. **Search Console + Bing** — verify the domain, set the `NEXT_PUBLIC_*_SITE_VERIFICATION`
   vars, submit `https://YOURDOMAIN/sitemap.xml`.
2. **GA4** — create a property; put the `G-XXXX` ID in Admin → Marketing. For server-side
   conversions also set `GA4_MEASUREMENT_ID` + `GA4_API_SECRET` (env).
3. **Google Ads** — put the `AW-XXXX` ID + a lead conversion label in Admin → Marketing;
   import the GA4 `generate_lead` conversion for bidding.
4. **Meta** — put the Pixel ID in Admin → Marketing; set `META_PIXEL_ID` + `META_CAPI_TOKEN`
   (env) for the server-side Conversions API.
5. **Odoo** — set `ODOO_URL`, `ODOO_DB`, `ODOO_USERNAME`, `ODOO_API_KEY` (env). Confirm on
   Admin → Integrations that it shows "Enabled"; submit a test lead.
6. **Consent** — if you serve EU/UK traffic, enable "Require cookie consent" in Admin →
   Marketing.
7. **Redirects** — as URLs change, add 301s in Admin → Redirects.

All server-side keys live only in environment variables (see `.env.example`); the public
tracking IDs are managed from the admin. Verify live integration status any time on
**Admin → Integrations**.

---

## 3. Roadmap / feasibility (next, not yet built)

These slot into the same seams with no re-architecture:

- **Google Ads offline conversion import (OAuth + developer token)** — upload won/qualified
  lead values back to Ads for value-based bidding. `GoogleConversionService` is the hook.
- **Two-way Odoo sync** — pull CRM stage changes back to update `Lead.status`; sync
  `res.partner` and quotations. Use `OdooService.execute` + a scheduled job/webhook.
- **A/B testing & landing pages** — a `LandingPage` content type + Edge middleware variant
  assignment; feeds the same conversion events.
- **UTM capture & attribution** — persist `utm_*`/`gclid`/`fbclid` on `Lead` for
  closed-loop reporting (add columns + capture in the contact form/middleware).
- **Server-side GTM** — move tagging server-side for durability and first-party cookies.
- **Programmatic SEO** — location/industry landing pages generated from CMS data.
- **Review/rating schema** — `AggregateRating` once testimonials carry ratings (the field
  already exists) for star-rich results.
- **Email marketing / automation** — connect the newsletter list to an ESP or Odoo Email
  Marketing via the existing webhook fan-out.
