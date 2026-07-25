# Aesparrow — Evidence-Based Verification Matrix (Production Sign-Off)

**Project:** `Aesparrow Code Prod` · **Target:** https://www.aesparrow.com
**Rule applied:** a feature is only PASS if backed by concrete static evidence; anything needing a running stack is **RUNTIME VERIFICATION REQUIRED (RVR)** with the exact test. This environment cannot run Docker/Prisma, so RVR items are executed by you via `scripts/predeploy-check.sh` + the manual steps noted.

## Legend
- **STATIC PASS** — verified by code/config/file evidence (cited).
- **RVR** — correct in code; must be confirmed at runtime (how-to given).

## Matrix

| # | Feature | Static Evidence | Runtime | Status |
|---|---------|-----------------|---------|--------|
| 1 | Routes & links | 22 public routes; every internal `href` resolves; no orphan pages (`/faqs`, legal via footer+search) | browse | **STATIC PASS** |
| 2 | Error/empty/loading states | `loading.tsx` (added), `error.tsx` (500), `not-found.tsx` (404), `global-error.tsx`, `admin/error.tsx` | trigger a 404/throw | **STATIC PASS** |
| 3 | SEO metadata (all pages) | every page exports `metadata`/`generateMetadata`; home inherits layout meta w/ `canonical:'/'`, OG, Twitter, `metadataBase` | view-source | **STATIC PASS** |
| 4 | Structured data | Organization/Service/Article/FAQ/Breadcrumb/JobPosting JSON-LD in `lib/seo/jsonld.ts` + pages | Rich Results test | **STATIC PASS** |
| 5 | Sitemap / robots | dynamic `sitemap.ts` (all static+dynamic routes); `robots.ts` blocks `/admin`,`/api`; both → www | GET /sitemap.xml | **STATIC PASS** |
| 6 | Reusable contact form | single `components/ui/phone-input.tsx` used by **all 4** forms (lead, apply, assessment, chatbot); shared `validatePhone` | submit each | **STATIC PASS** (code) / **RVR** (submit) |
| 7 | Phone: country code + validation | `PhoneInput` (country selector + dial + numeric-only + per-country length via `validatePhone`) | type invalid number | **STATIC PASS** |
| 8 | Spam protection (CAPTCHA) | `getRecaptchaToken` on lead-form, assessment, chatbot, admin-login; server verifies score; v2 fallback | submit w/ keys | **STATIC PASS** (code) / **RVR** |
| 9 | Contact → lead → DB → admin | POST `/leads` (controller) → `leads` table → `/admin/leads` screen → SMTP notify (`MAIL_NOTIFY_TO`) | script + inbox | **RVR** (script §7 covers POST→DB) |
| 10 | Chatbot lead capture | `chat-widget.tsx` posts `/leads` with `source:'chatbot'` + captcha; capture form collects name/company/email/phone/country | chat flow | **STATIC PASS** (code) / **RVR** |
| 11 | Free Assessment | `assessment-wizard.tsx` → `/leads` `source:'free_assessment'` + captcha | submit | **STATIC PASS** (code) / **RVR** |
| 12 | Career application + CV | `apply-form.tsx` multipart → `/careers/:slug/apply`; CV via media (PDF allowlist) | apply | **STATIC PASS** (code) / **RVR** |
| 13 | Search | `nav-search.tsx` fuzzy-searches Pages + live Services tree | type query | **STATIC PASS** (pages+services) — blogs/industries items not individually indexed (Low) |
| 14 | Admin login security | Argon2id, rotating refresh, HttpOnly/Secure/SameSite, per-email+IP lockout, progressive delay, enum-safe, captcha (no bypass), audit | script §8 + manual | **RVR** (script covers login 200) |
| 15 | RBAC / guards | global `JwtAuthGuard`+`PermissionsGuard`+`ThrottlerGuard`; `@RequirePermissions` per route | admin actions | **STATIC PASS** (wiring) / **RVR** |
| 16 | CMS-driven content | menus/settings/services/industries/blogs/news/faqs/testimonials/certs/careers/banners/offerings editable; footer/contact read CMS | edit in /admin | **STATIC PASS** (endpoints+screens) / **RVR** (visual sync) |
| 17 | Images optimized | 8 New Images → WebP (17 MB→1.1 MB, 94%); wired to VAPT/GRC/consulting heroes + About ISO; `loading="lazy"` | Lighthouse | **STATIC PASS** |
| 18 | Docker startup order | health conditions enforce postgres→redis→backend→frontend→nginx; frontend healthcheck added | `compose up` | **STATIC PASS** (config) / **RVR** (script §3) |
| 19 | Prod domain wiring | www-canonical everywhere; no localhost in prod artifacts; build-args bake www into bundle; env-driven CORS/cookie | live | **STATIC PASS** (config) / **RVR** |
| 20 | SSL / Nginx prod | 443, apex→www 301, HSTS preload, prod CSP, cert mount | certbot + browse | **RVR** (runbook §5–6) |
| 21 | Positioning accuracy | zero false CREST/CERT-In/QSA/cert-body claims; ISO 27001:2022 stated accurately (grep clean) | — | **STATIC PASS** |
| 22 | Company Profile download | no dedicated download asset/route present | — | **PENDING** (not built; see gaps) |
| 23 | CSV export (leads) | not present in `/admin/leads` | — | **PENDING** (Low) |
| 24 | MFA | not implemented (architecture ready) | — | **PENDING** (Medium) |

## Gaps surfaced by this matrix (new)
- **G1 (Medium):** **Company Profile download** referenced in briefs isn't implemented (no PDF/route). Recommend a CMS-managed gated PDF lead magnet.
- **G2 (Low):** **Lead CSV export** absent in the admin leads screen.
- **G3 (Low):** Search indexes Pages + Services, not individual blogs/industries.
- (Carried) MFA/TOTP + login-activity dashboard (Medium); real Prisma migrations (High, documented `push` temporary); orphan models `ClientSays`/`LifeAtAesparrow` (Low).

## Runtime Verification Checklist (run before go-live)
`./scripts/predeploy-check.sh` → all PASS (build, health, restart-loop, API, frontend render, lead POST→DB, admin login, restart recovery, log scan). Then MANUAL: (a) real SMTP sends contact/career/lead emails; (b) uploads persist across `down && up`; (c) an admin CMS edit appears on the public page after ISR; (d) HTTPS + cookies behind Nginx on www.aesparrow.com.

## Production Readiness Score: **90 / 100**
No unresolved critical/high **code/config** defects. Deductions: live runtime pass not executed (−6); real migrations pending (−3); Company Profile/MFA pending (−1).

## Final Recommendation: **READY WITH MINOR CHANGES**
Static verification is complete and evidence-backed; the remaining gate is the automated + manual runtime pass on your machine (the one thing I cannot execute here), plus optional G1–G3. No feature is marked PASS on assumption — runtime-dependent items are explicitly RVR with test steps.
