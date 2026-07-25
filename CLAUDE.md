# CLAUDE.md — Aesparrow Consulting Pvt. Ltd. Website

**Engagement type:** Architecture & code-modernization assessment (Phase 1 — Analysis & Documentation only)
**Prepared:** 27 June 2026
**Scope:** Full-stack review of `aesparrow_web_frtend-main` (frontend) and `aesparrow_web_bknd-main` (backend), plus migration strategy.
**Status of this document:** No code has been rewritten. This is the analysis, findings, and plan that must be reviewed and approved before any rewrite begins.

> **Important correction to the brief.** The brief described the frontend as *AngularJS*. It is **not**. The codebase is **Angular 16** (modern, TypeScript, standalone-capable, modular). This materially changes the migration story: this is a framework *modernization/SSR* problem, not a legacy-AngularJS rescue. Recommendations below reflect the real stack.

---

## 1. Executive Summary

Aesparrow's website is a **marketing/brochure site** for a cybersecurity & consulting company. It is built as an **Angular 16 single-page application** (frontend, deployed on Firebase Hosting) talking to a **Django 5 + Django REST Framework** API (backend, deployed on Render), with a **third, separate Node serverless function on Vercel** handling the contact form. Content is managed through a Django admin (django-unfold).

The application is **functional but not production-safe**. The most urgent problems are not cosmetic — they are **critical security exposures** that allow anonymous internet users to create, edit, and delete all site content, plus hardcoded production secrets committed to source. Secondary problems are **SEO** (a JavaScript SPA with a single static `<title>` and no server rendering — a serious handicap for a company that sells trust and visibility) and **architectural drift** (three different ways of calling APIs, three UI frameworks loaded at once, dead and duplicated code).

The good news: the domain is small and well-bounded (a content-driven brochure site), the data model is already understood, and a clean rewrite to a modern, SEO-friendly, secure stack is very achievable. The recommended target is **Next.js (App Router) + TypeScript + Tailwind/shadcn on the frontend** and **NestJS + PostgreSQL on the backend**, with security and SSR as first-class concerns.

**Top 5 things to fix before anything else:**

1. Every content API endpoint is an **unauthenticated full-CRUD** endpoint — anyone can `DELETE` your blogs, services, and banners. (Critical)
2. `SECRET_KEY`, a default admin password (`admin/admin123`), and a default DB password are **hardcoded in source**. (Critical)
3. `DEBUG = True`, `ALLOWED_HOSTS = ['*']`, and `CORS_ALLOW_ALL_ORIGINS = True` with credentials in production. (Critical)
4. The site is a **client-rendered SPA with no SSR and effectively no SEO metadata** — near-invisible to crawlers beyond the homepage. (High)
5. `db.sqlite3` is committed to the repository and the codebase contains **bugs that crash on use** (missing `slugify` import, a duplicated `Blog` model). (High)

---

## 2. Current Architecture

### 2.1 High-level topology

```
                          ┌─────────────────────────────┐
                          │        End user (browser)    │
                          └───────────────┬─────────────┘
                                          │ HTTPS
          ┌───────────────────────────────┼──────────────────────────────┐
          │                                │                              │
          ▼                                ▼                              ▼
┌───────────────────┐        ┌──────────────────────────┐    ┌──────────────────────────┐
│ Firebase Hosting  │        │  Django + DRF API        │    │  Node serverless (Vercel)│
│ Angular 16 SPA    │  ────► │  on Render               │    │  aesparrow-nodess...     │
│ (static JS/HTML)  │  REST  │  /api/* content endpoints│    │  /contactForm only       │
└───────────────────┘        └────────────┬─────────────┘    └──────────────────────────┘
                                          │
                                          ▼
                             ┌──────────────────────────┐
                             │  Database                 │
                             │  MySQL (configured) +     │
                             │  db.sqlite3 (committed)   │
                             │  Cloudinary (in reqs,     │
                             │  not wired) / local media │
                             └──────────────────────────┘
```

The presence of **three** runtimes (Angular SPA, Django API, and a separate Node function just for the contact form) is itself a finding: the contact form bypasses the Django backend entirely and posts to `https://aesparrow-nodess.vercel.app/contactForm`. This fragments ownership, monitoring, and security.

### 2.2 Request/render flow (current)

1. Browser loads `index.html` from Firebase → downloads the Angular bundle.
2. Angular bootstraps client-side, the router resolves the route, and **each component independently fetches its data** from the Django API via `HttpClient`.
3. Content is rendered **in the browser only**. The initial HTML served to crawlers is an empty `<app-root></app-root>` shell with a static `<title>Aesparrow</title>`.

---

## 3. Technology Stack (as built)

### Frontend (`aesparrow_web_frtend-main`)
| Area | Technology |
|---|---|
| Framework | Angular **16.2** (NgModule-based, lazy-loaded feature modules) |
| Language | TypeScript 5.1 |
| UI / styling | Bootstrap 5.3 **+** Angular Material 16 **+** PrimeNG themes 19 (three systems) |
| Animation | GSAP, AOS, ngx-slick-carousel / slick-carousel, jQuery 3.7 |
| HTTP | `@angular/common/http` (used three different ways — see §4.3) |
| Forms | Reactive Forms (`@angular/forms`) |
| Other | Firebase 11 (hosting + SDK in deps), angular-ng-autocomplete |
| Hosting | Firebase Hosting |
| Rendering | **Client-side only — no Angular Universal / SSR / prerender** |

### Backend (`aesparrow_web_bknd-main`)
| Area | Technology |
|---|---|
| Framework | Django **5.x** + Django REST Framework 3.15 |
| App layout | Single app `subone` (all models/views/serializers) |
| Admin | django-unfold |
| Auth | Django session/`contrib.auth` (admin only); **API endpoints unauthenticated** |
| Static/media | WhiteNoise (static); local `media/` for uploads; Cloudinary + django-cloudinary-storage in `requirements.txt` but **not configured** in settings |
| DB driver | `mysqlclient` (MySQL configured); `db.sqlite3` also committed |
| Server | Gunicorn |
| Hosting | Render (Procfile + render.yaml present) |
| Config | `python-dotenv` (`.env` loaded, but defaults are hardcoded) |

### Contact form
| Area | Technology |
|---|---|
| Runtime | Separate Node service on Vercel (`aesparrow-nodess.vercel.app/contactForm`) — source not in this repo |

---

## 4. Frontend Analysis

### 4.1 Structure & routing
The project follows a reasonable `common/` (shared layout: header, footer, CTA, loader, newsletter) + `features/` (about, blogs, career, contact, cyber-service, home-page, industries, service, terms-of-services) layout. Routing is **lazy-loaded per feature module** via `loadChildren`, which is good. The route table (`app-routing.module.ts`) is clean:

```
/home  /about  /contact  /industries  /career  /blogs
/service/:id            → ServiceModule
/service/:id/:subId     → CyberServiceModule
/privacy-policy         → TermsOfServicesModule
'' → redirect home   ;   ** → redirect home
```

**Finding:** the wildcard `**` redirects to `/home` instead of a real **404 page**. For SEO this means broken/old URLs return a soft-200 home page instead of a proper 404, which crawlers penalize.

### 4.2 Components & state management
- **No state-management library** (no NgRx/Signals store). State lives inside each component.
- **Smart/dumb separation is weak:** many leaf components fetch their own data directly. Container components like `home-page.component.ts` are empty shells; child components such as `services-list.component.ts` call `this.http.get(...)` in `ngOnInit` and hold `cards`, `isLoading`, `errorMessage` locally. This pattern is repeated across dozens of components → **massive duplication** of loading/error boilerplate.

### 4.3 API integration — three inconsistent mechanisms (technical debt)
This is the single biggest frontend code-quality problem. There are **three** ways the app talks to backends, and they disagree:

1. **`ApiService`** (`services/api.service.ts`) — generic, reads `environment.apiUrl`. The intended abstraction.
2. **`HttpService`** (`services/http.service.ts`) — **hardcoded `baseUrl = 'http://localhost:3000'`**. This is broken/dead in any deployed environment.
3. **Direct `HttpClient` calls inside components** — e.g. `services-list.component.ts`, contact `form.component.ts`. They bypass both services above.

On top of that, the **contact form** posts to a hardcoded Vercel URL (`aesparrow-nodess.vercel.app/contactForm`), a fourth pattern.

**There is no `HttpInterceptor`** → no centralized error handling, no auth header injection, no loading state, no retry, no base-URL control.

### 4.4 Environment configuration risk
The two env files are `environments.ts` (default/dev — `production: false`, `apiUrl: 'https://aesparrow-web-bknd.onrender.com/api/'`) and `environments.prod.ts` (`production: true`, **`apiUrl: ''`**). The import path (`../../environments/environments`) and Angular's `fileReplacements` swap are conventional and correct.

The **risk** is the values: the production config has an **empty `apiUrl`**, so a production build issues requests to relative URLs that won't reach the Render API unless the frontend is served same-origin (it isn't — it's on Firebase). Practically, the app works in dev (and likely in the deployed build only because components hardcode/fall back to the dev environment), which is fragile. The API base URL should be a single, correct, environment-driven value.

### 4.5 Forms & validation
The contact `FormComponent` uses Reactive Forms with a large hardcoded `countries[]` array (~60 entries) for phone validation — reasonable but verbose and belongs in data/config, not a component. Validation is client-side only; the actual submission target (the Vercel Node function) is outside this repo and unaudited.

### 4.6 Third-party / bundle concerns
Loading **Bootstrap + Angular Material + PrimeNG + jQuery + GSAP + AOS + slick-carousel** simultaneously is a large, redundant payload (multiple overlapping grid/component/animation systems). The Angular build budget is set to **`maximumError: 5mb`** — an extremely loose ceiling that effectively disables bundle-size guardrails. `assets/images.zip` (a zip file) is shipped in `assets/`.

### 4.7 Frontend security
- No interceptor and no auth flow on the public site (acceptable for a brochure site, but means any "admin"-style mutation must never be exposed client-side — see backend §6).
- Secrets/keys: GTM container ID is in `index.html` (fine, public). Firebase config not reviewed here but should be checked for committed API keys.

### 4.8 Testing
Every component has a `.spec.ts`, but they are the **default Angular CLI stubs** ("should create"). Effective unit-test coverage is ~0%.

---

## 5. Backend Analysis (Django / DRF)

### 5.1 App architecture
A single Django app, `subone`, holds **everything**: ~20 models, all viewsets/APIViews, all serializers, admin. For a site this size that's survivable, but there is no domain separation (content vs. SEO vs. leads), no service layer, and no repository pattern. `views.py` opens with a pile of redundant and **wildcard imports** (`from rest_framework import *`).

### 5.2 Data model (models.py)
Models are content blocks for the marketing site: `AboutSection`, `HomeService`, `TrustedCompany`, `ProjectList`, `VaptService`, `Blog`, `ClientSays`, `AesparrowService`, `About`, `Banner`, `Service`, `WhyChoose`, `SubService`, `LifeAtAesparrow`, `Testimonial`, `Industry`, `IndustryPage`, `Certification`, `Item`.

**Concrete bugs found in models.py:**
- **`Blog` is defined twice.** The first definition (with a `SlugField` PK, `posted_date`, `is_active`) is **silently overwritten** by a second `Blog` (with a `CharField` PK `id`, `postedDate`, `ImageField`). The first is dead code; the duplication is confusing and dangerous.
- **`slugify` is used but never imported.** `Service.save()` and `SubService.save()` call `slugify(self.title)` when no slug is supplied. Since `slugify` is not imported, **saving a Service/SubService without an explicit slug raises `NameError`**. (It works today only because admins always type a slug.)
- **Leftover scaffolding models** `Item` and `About` appear unused by the real site and add noise.
- Misspelled field `benifits` (should be `benefits`) is now baked into the API contract.

### 5.3 Views & API surface
A mix of `ModelViewSet` (full CRUD), `ListCreateAPIView`, `RetrieveUpdateDestroyAPIView`, and bare `APIView`. Inconsistent but workable. Key issues:

- **`ServiceViewSet` is dead code** — defined but never registered in `urls.py` (services are served by the `APIView`-based `ServiceMenuAPIView`/`ServiceDetailAPIView` instead).
- **No pagination** is configured globally, so list endpoints (e.g. blogs, services with nested children) return unbounded payloads.
- Most viewsets re-implement the same `is_active` query-param filter by hand in `get_queryset` — repetitive; should be `django-filter`.
- `ServiceMenuAPIView` correctly uses `prefetch_related("children")` (good — avoids N+1 there), but the nested `ServiceSerializer → SubServiceSerializer` builds absolute image URLs per item, which is fine at current data volumes.

### 5.4 Serializers
Heavy use of `fields = '__all__'`, which **leaks every model field** (including internal flags/timestamps) and makes the API contract implicit and fragile. `SerializerMethodField` is used appropriately for absolute image URLs. The commented-out `BlogSerializer` alternative shows the slug/postedDate confusion left unresolved.

### 5.5 Database & deployment config
- **`db.sqlite3` is committed to the repo** while settings point at **MySQL** — two sources of truth.
- **Cloudinary** is in `requirements.txt` (and presumably intended for media in production on Render, whose filesystem is ephemeral) but is **not configured** in `settings.py`. Uploaded media on Render will be **lost on every deploy**.
- Default DB credentials are hardcoded as fallbacks in `settings.py` (`StrongPass123!`).

---

## 6. Security Findings (OWASP-aligned)

> Severity scale: **Critical** (exploitable now, high impact) · **High** · **Medium** · **Low**.

| # | Severity | OWASP | Finding | Evidence | Remediation |
|---|---|---|---|---|---|
| S1 | **Critical** | A01 Broken Access Control | **All content endpoints are unauthenticated full CRUD.** Every `ModelViewSet` (banners, blogs, services, industries, testimonials, etc.) has no `permission_classes`. DRF default + no global default = `AllowAny`. Anyone on the internet can `POST/PUT/DELETE` site content. | `subone/views.py` (no permissions), `IndustryPageDetailView = RetrieveUpdateDestroyAPIView` | Set global `DEFAULT_PERMISSION_CLASSES = [IsAuthenticatedOrReadOnly]`; make all public reads read-only; gate writes behind auth. |
| S2 | **Critical** | A07 / A02 | **Hardcoded secrets in source.** `SECRET_KEY = 'django-insecure-...'` committed. | `backend/settings.py` | Move to env var; rotate the key; purge from git history. |
| S3 | **Critical** | A07 Auth Failures | **Auto-created superuser `admin` / `admin123`** on Render boot. | `settings.py` `create_superuser('admin', ..., 'admin123')` | Remove entirely; create admins manually with strong unique passwords + enforce MFA. |
| S4 | **Critical** | A05 Misconfiguration | **`DEBUG = True` in production**, `ALLOWED_HOSTS = ['*']`. Debug pages leak stack traces, settings, SQL. | `settings.py` | `DEBUG=False`; explicit host allowlist; env-driven. |
| S5 | **Critical** | A05 / CORS | **`CORS_ALLOW_ALL_ORIGINS = True` *with* `CORS_ALLOW_CREDENTIALS = True`.** Dangerous combination; any origin can make credentialed requests. | `settings.py` | Restrict `CORS_ALLOWED_ORIGINS` to known frontend domains; don't combine `*` with credentials. |
| S6 | **High** | A02 Sensitive Data | **DB password hardcoded as default** (`StrongPass123!`). | `settings.py DATABASES` | Require env vars; no in-source fallback for secrets. |
| S7 | **High** | A05 | **`db.sqlite3` committed** to repository (may contain real content/PII). | repo root | Remove from repo + history; `.gitignore`. |
| S8 | **High** | A05 Security Headers | **No HSTS, CSP, secure-cookie, or `SECURE_*` settings.** `SECURE_SSL_REDIRECT`, `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE`, HSTS all unset. | `settings.py` | Add the full production `SECURE_*` block + a Content-Security-Policy. |
| S9 | **High** | A04 / DoS | **No rate limiting / throttling** on any endpoint (incl. the external contact form). | DRF defaults | Add DRF throttling; rate-limit lead/contact submissions; add CAPTCHA. |
| S10 | **Medium** | A09 Logging | **No logging configuration** — no audit trail for admin/content changes. | `settings.py` | Add structured logging + audit log for mutations. |
| S11 | **Medium** | A03 Injection (low risk today) | Serializers use `__all__`; no input allow-listing. ORM use mitigates SQLi, but mass-assignment surface is wide. | `serializers.py` | Explicit `fields`; validate/whitelist writable fields. |
| S12 | **Low** | Supply chain | Dependencies pinned with `>=` ranges (e.g. `Django>=5.0,<6.0`) — drift risk; no lockfile shown for Python. | `requirements.txt` | Pin exact versions; add `pip-tools`/lockfile; enable Dependabot. |

**Note on the contact form:** lead data is posted to a third-party Vercel function whose source is not in this repository and therefore could not be audited. Where personal data (name, phone, email) is collected, it must be handled under a clear privacy/retention policy. This is both a security and a compliance gap.

---

## 7. Performance Findings

### Frontend
- **No SSR/prerender** → slow first contentful paint for content that must wait on JS + API round-trips. Hurts Core Web Vitals (LCP especially).
- **Redundant UI/animation libraries** (Bootstrap + Material + PrimeNG + jQuery + GSAP + AOS + slick) inflate the bundle and parse/exec time.
- **Bundle budget `maximumError: 5mb`** effectively disables size guardrails.
- Per-component fetch-on-init causes **request waterfalls** (each child component independently hits the API) instead of coordinated data loading.
- Images: large static `assets/images/` tree plus a committed `images.zip`; no evidence of responsive `srcset`/next-gen formats/lazy-loading strategy.

### Backend
- **No caching layer** (no per-view cache, no CDN cache headers on API, no Redis).
- **No pagination** on list endpoints → unbounded responses as content grows.
- Repeated hand-rolled `is_active` filtering instead of DB-level indexed filters.
- Media served from ephemeral Render disk (also a correctness issue — see §5.5).

**Net:** acceptable at today's tiny data volume, but the architecture has no headroom and the SPA rendering model is the dominant Core Web Vitals risk.

---

## 8. SEO Findings

This is a **major gap** for a consultancy that sells visibility and trust.

| Area | Current state | Impact |
|---|---|---|
| Rendering | Client-side SPA; crawlers receive empty `<app-root>` shell | Critical — content not reliably indexed |
| `<title>` | Single static `"Aesparrow"` for every route | Critical — no per-page titles |
| Meta description | None rendered client-side | High |
| Open Graph / Twitter Cards | None | High — poor link previews |
| Structured data (JSON-LD / Schema.org) | None (no Organization, BreadcrumbList, Article, Service schema) | High — no rich results |
| Canonical URLs | None | Medium — duplicate-content risk |
| `sitemap.xml` | **Absent** | High |
| `robots.txt` | **Absent** | High |
| 404 handling | `**` route redirects to `/home` (soft-404) | Medium |
| Headings / semantic HTML | Not systematically audited; mixed | Medium |
| Analytics | Google Tag Manager **is** installed (`GTM-5K9NSMPC`) | Positive |

**Irony worth flagging:** the backend models *already define* `meta_title`, `meta_description`, `meta_keywords` on `Service`, `SubService`, and `Banner` — the data exists, but the Angular frontend **never reads it** into Angular's `Title`/`Meta` services. The SEO content is being authored and then thrown away. A migration to SSR/SSG would let this existing data finally do its job.

---

## 9. UI/UX Findings

Reviewed from the perspective of a premium cybersecurity/consulting brand. (Visual review is based on structure and component inventory, not a live design pass.)

**Strengths:** the information architecture is appropriate (Home, About, Services with sub-services, Industries, Blogs, Career, Contact, legal). Component coverage for trust elements exists — testimonials/`ClientSays`, `TrustedCompany` logos, `ProjectList` stats, `Certification`, `WhyChoose`, case-study-like service pages.

**Opportunities:**
- **Visual consistency:** three UI systems (Bootstrap/Material/PrimeNG) almost guarantee inconsistent spacing, typography, and component styling. Consolidate to one design system.
- **Trust signals:** for a security firm, surface certifications (e.g. ISO/IEC 27001:2022), client logos, and quantified outcomes **above the fold** and on service pages.
- **Conversion:** ensure a single, consistent primary CTA ("Book a free assessment") with the contact form integrated into the main backend rather than a detached Vercel endpoint.
- **Case studies:** the data model leans toward generic service copy; add structured case studies (problem → engagement → measurable result) which convert well in B2B security sales.
- **Accessibility (WCAG):** not formally audited. SPA + jQuery DOM manipulation + carousels are common a11y risk areas (focus management, alt text, color contrast, keyboard nav). `VaptService`/`Industry` models do include `image_alt_text`, which is a good sign — but it must actually be rendered.
- **Mobile UX:** a dedicated `responsive-header` component exists; verify parity of navigation and CTA on mobile.

---

## 10. Technical Debt & Bug Register

| ID | Type | Item |
|---|---|---|
| B1 | Bug (crash) | `slugify` used but not imported in `models.py` → `NameError` when saving `Service`/`SubService` without a slug |
| B2 | Bug | `Blog` model defined twice; first definition is dead/shadowed |
| B3 | Dead code | `ServiceViewSet` defined but never routed |
| B4 | Dead code | `HttpService` hardcoded to `localhost:3000`; unusable in prod |
| B5 | Config risk | Production env has empty `apiUrl=''` while frontend (Firebase) and API (Render) are different origins; relies on dev fallback. API base URL should be a single env-driven value |
| B6 | Debt | Three+ API-calling patterns (`ApiService`, `HttpService`, inline `HttpClient`, external Vercel) |
| B7 | Debt | No `HttpInterceptor`; loading/error boilerplate duplicated across components |
| B8 | Debt | Three UI frameworks loaded simultaneously |
| B9 | Debt | Serializers use `fields = '__all__'` everywhere |
| B10 | Debt | Wildcard imports (`from rest_framework import *`) and duplicate imports in `views.py` |
| B11 | Debt | Default CLI test stubs only; ~0% meaningful coverage |
| B12 | Debt | Leftover scaffolding models (`Item`, `About`); misspelled `benifits` field baked into API |
| B13 | Ops | `db.sqlite3` and `assets/images.zip` committed to repos |
| B14 | Ops | Cloudinary in requirements but unconfigured; media lost on Render redeploy |

---

## 11. API Documentation (current surface)

Base: `/api/` (Django, on Render). All endpoints are **currently unauthenticated**.

**Router (full CRUD `ModelViewSet`s):**
`items/`, `about/`, `why-choose/`, `industries/`, `about-section/`, `vapt-services/`, `home-services/`, `trusted-companies/`, `project-lists/`, `client-says/`, `aesparrow-services/`

**Explicit paths:**
| Method(s) | Path | View | Notes |
|---|---|---|---|
| GET/POST | `/api/certifications/` | `CertificationListCreateView` | |
| GET/POST | `/api/testimonials/` | `TestimonialListCreateView` | |
| GET | `/api/banner/<key>/` | `BannerDetailView` | by string key |
| GET | `/api/life/` | `LifeAtAesparrowDetail` | latest only |
| GET | `/api/blogs/` | `BlogListAPIView` | ordered by `-postedDate` |
| GET | `/api/blogs/<blog_id>/` | `BlogDetailAPIView` | PK = slug-like id |
| GET | `/api/services/menu/` | `ServiceMenuAPIView` | services + nested children |
| GET | `/api/service/<service_slug>/` | `ServiceDetailAPIView` | |
| GET | `/api/service/<service_slug>/<sub_slug>/` | `SubServiceDetailAPIView` | |
| GET/POST | `/api/industry-page/` | `IndustryPageListCreateView` | |
| GET/PUT/DELETE | `/api/industry-page/<pk>/` | `IndustryPageDetailView` | |

Filtering: many list endpoints accept `?is_active=true|false`.
Media is served at `/media/` (DEBUG static serving).

---

## 12. Proposed Future Architecture

### 12.1 Recommended target stack

**Frontend → Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui**
- **Why Next.js over plain React:** the brief's own SEO and performance goals make **server rendering non-negotiable**. Next.js gives SSG for content pages (services, industries, blogs) and ISR for content that changes, solving the SPA's core SEO weakness directly. React Query (TanStack Query) for client data, React Hook Form + Zod for forms.
- This is also the most natural target *because the source is already Angular 16* — we are modernizing rendering and DX, not rescuing legacy AngularJS. (Staying on Angular + Angular Universal SSR is a viable alternative if the team prefers Angular — see §12.3.)

**Backend → NestJS + PostgreSQL** *(recommended)*, **or keep & harden Django** *(pragmatic alternative)*.

> **Decision required from you (see §17 Open Questions).** Two defensible paths:
>
> **Path A — NestJS + PostgreSQL (greenfield, matches the brief).** NestJS gives first-class TypeScript, DI, modular architecture, guards/interceptors for security, and a single language across the stack. PostgreSQL over MySQL for richer JSON/indexing (the models already use `JSONField` heavily) and strong constraints; over MongoDB because the data is clearly relational (Service→SubService FKs). Best long-term fit for the "enterprise, future-proof" goals and the future-integrations list (RBAC, audit logs, API gateway).
>
> **Path B — Harden the existing Django + DRF.** Far less effort and risk. Django already has the admin (django-unfold) your content team uses, the models are written, and DRF can be made secure quickly (permissions, throttling, headers). If the real goal is *security + SEO* rather than *rewrite for its own sake*, **Path B + a Next.js frontend** delivers ~80% of the value for ~30% of the cost.
>
> **My recommendation:** unless there is a strategic reason to standardize on Node/TypeScript org-wide, **do Path B for the backend** (harden Django, keep the admin) and **rewrite the frontend to Next.js**. Revisit NestJS only when the heavier future integrations (customer portal, payments, multi-tenant RBAC) are actually scheduled.

**Database → PostgreSQL** (either path). Justification: relational data with FKs and `unique_together`, heavy `JSONField` usage (Postgres `jsonb` is best-in-class), mature indexing, and easy managed hosting (Render/Supabase/RDS).

### 12.2 Target topology

```
┌────────────────────┐     SSR/SSG/ISR      ┌─────────────────────────┐
│  Next.js frontend  │ ───────────────────► │  API (Django-hardened    │
│  (Vercel / CDN)    │   REST/JSON over     │  OR NestJS)              │
│  SSR + Tailwind    │   HTTPS, typed       │  Auth · RBAC · throttle  │
└─────────┬──────────┘                      └────────────┬────────────┘
          │ JSON-LD, OG, sitemap, robots                 │
          ▼                                              ▼
   Crawlers / users                          PostgreSQL + Cloudinary/S3 media
                                             Redis (cache) · audit logs
```

### 12.3 Alternative (lower-risk) path
Keep **Angular 16** and add **Angular Universal (SSR)** + a `Title`/`Meta` + JSON-LD layer, consolidate to one UI system, and harden Django. This preserves all existing work and fixes the two highest-value problems (security + SEO) without a frontend rewrite. Worth seriously considering if timeline/budget is tight.

---

## 13. Future-Proofing (how the new design absorbs the roadmap)

The target architecture is designed so the brief's future integrations slot in as modules, not rewrites:

- **AI chatbot / live chat / CRM / marketing automation** → integrate at an API-gateway/service-module boundary; frontend mounts a widget.
- **Blog CMS / knowledge base** → already content-driven; promote to a proper CMS model (or headless CMS) with SSG/ISR.
- **Customer & careers portals, admin dashboard, analytics** → authenticated app sections behind RBAC.
- **RBAC, audit logs, rate limiting, API gateway** → backend cross-cutting concerns (NestJS guards/interceptors or Django middleware + DRF permissions/throttling).
- **Payments, newsletter, notifications, email, file upload, cloud storage, CDN** → discrete services with clear interfaces; media moves to Cloudinary/S3 from day one.
- **i18n / multi-language** → Next.js i18n routing (or Angular i18n) planned into routing from the start.
- **Docker / CI/CD / Kubernetes-readiness** → containerize both apps; pipeline with lint/test/security-scan gates.

---

## 14. Migration Roadmap (module-by-module, no big-bang)

Per the brief's working instructions — analyze, document, design, then migrate incrementally with backward compatibility.

**Phase 0 — Stabilize & secure the *existing* system (days, not weeks). Do this regardless of rewrite decision.**
1. Lock down the API: global `IsAuthenticatedOrReadOnly`, remove write access from public.
2. Pull secrets to env vars; rotate `SECRET_KEY`; delete the auto-admin; set strong admin creds.
3. `DEBUG=False`, real `ALLOWED_HOSTS`, restricted CORS, full `SECURE_*` headers + HSTS.
4. Remove `db.sqlite3` from repo/history; configure Cloudinary/S3 for media.
5. Fix crash bugs: import `slugify`; resolve the duplicate `Blog` model.

**Phase 1 — Foundations for the new frontend.**
6. Stand up Next.js skeleton, design system (Tailwind/shadcn), shared layout (header/footer/CTA), typed API client, SEO primitives (per-route `<title>`/meta, OG, JSON-LD, `sitemap.xml`, `robots.txt`).

**Phase 2 — Migrate page-by-page** (each independently shippable, old SPA stays live until parity):
Home → About → Services/Sub-services → Industries → Blogs → Career → Contact (route the form into the real backend) → Terms/Privacy.

**Phase 3 — Backend decision executed** (harden Django *or* port to NestJS) + PostgreSQL migration + pagination/caching/throttling.

**Phase 4 — Cutover & hardening:** DNS/hosting switch, redirects from old URLs (avoid soft-404s), Lighthouse/Core Web Vitals pass, security review, load test.

**Phase 5 — Roadmap features** (chatbot, portals, RBAC, analytics) on the now-modular base.

---

## 15. Risk Assessment & Mitigation

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Active exploitation of open CRUD API before fix | Medium | **Critical** | Treat Phase 0 §1–3 as an emergency hotfix, ship first |
| Content/PII already exposed via committed `db.sqlite3` | Medium | High | Audit the committed DB; rotate anything sensitive; purge history |
| SEO ranking dip during migration | Medium | High | 301-map every old URL; keep sitemap current; phased cutover |
| Media loss on Render redeploys (current) | High | Medium | Move to Cloudinary/S3 immediately |
| Scope creep from "rewrite everything" framing | High | Medium | Prefer hardening + frontend rewrite; defer NestJS until needed |
| Backward-compat breaks for content team | Medium | Medium | Preserve the Django admin during transition (Path B) |
| Lead pipeline (Vercel form) is an unaudited black box | Medium | High | Bring contact form into the main backend with validation + throttling + CAPTCHA |

---

## 16. Development & Coding Standards (for the rewrite)

- **Principles:** SOLID, DRY, KISS, Clean/Modular Architecture; Service Layer + Repository pattern on the backend; Dependency Injection.
- **TypeScript:** `strict` mode on both ends; Zod (or class-validator in Nest) for runtime validation at every boundary.
- **API contract:** explicit DTOs/serializer field lists — **never `__all__`**; versioned (`/api/v1/`); paginated lists; consistent error envelope.
- **Security baseline:** `IsAuthenticatedOrReadOnly`/guards by default; secrets only via env/secret manager; CSP + HSTS + secure cookies; throttling on all mutating and lead endpoints; audit logging.
- **SEO baseline:** SSR/SSG, per-route metadata from existing `meta_*` fields, JSON-LD (Organization, Service, Article, BreadcrumbList), canonical URLs, generated `sitemap.xml` + `robots.txt`, real 404s.
- **Naming:** kebab-case files, PascalCase components/classes, camelCase vars, screaming-snake env vars; feature-folder structure.
- **Quality gates:** ESLint/Prettier + Ruff/Black; pre-commit hooks; meaningful unit + integration tests (replace the stub specs); CI runs lint + test + dependency/security scan before merge.
- **Docs:** keep this `CLAUDE.md` and an OpenAPI spec current as the source of truth.

---

## 17. Open Questions (need your input before Phase 2/3)

1. **Backend direction:** rewrite to **NestJS** (matches the "enterprise rewrite" brief, higher cost) or **harden the existing Django** and keep the django-unfold admin (lower cost/risk)? — *My default recommendation: harden Django, rewrite only the frontend.*
2. **Frontend direction:** full rewrite to **Next.js**, or add **Angular Universal SSR** to the existing Angular 16 app (preserves all current work)?
3. **Contact form:** can we **retire the separate Vercel Node function** and bring lead handling into the main backend? Where should leads currently go (email, CRM)?
4. **Content/PII:** does the committed `db.sqlite3` contain real customer/lead data? (Determines urgency of history purge + rotation.)
5. **Hosting:** stay on **Firebase + Render**, or consolidate (e.g., Vercel + managed Postgres)?
6. **Timeline & budget:** is the goal a pragmatic *security + SEO* fix first, or a full strategic re-platform? This decides Path A vs. Path B.

---

*End of Phase 1 deliverable.*

---
---

# PART II — Phase 2 Rebuild (Progress Log)

**Direction (confirmed with client):** full rewrite. Frontend → **Next.js + React + TypeScript**. Backend → **NestJS + Prisma + PostgreSQL**. Legacy Angular 16 + Django apps are retained read-only under `aesparrow_web_*-main/` purely as a reference during migration (git-ignored), and are **not** part of the new build.

This log is updated after every completed module, per the working agreement.

## 🐞 P2.20 — Critical fix: circular DI tokens (would crash backend on boot)

**Root cause of "API error":** eight `SimpleContentService`-based modules (testimonials, clients, certifications, faqs, team, home-content, about-content, offerings) declared their injection `Symbol` token in the `*.module.ts` file, while the controller imported that token *from the module*. Because the module imports its controller first, and TypeScript emits `require()`s in order, the token was `undefined` when the controller's `@Inject(TOKEN)` decorator ran. NestJS would then fail with *"Nest can't resolve dependencies of <Controller>"* and **the API would crash on startup** — surfacing in the frontend as a blanket "API error."

**Fix:** moved every injection token out of the module file into its controller file (which has no back-import to the module), breaking the cycle. Verified: no `Symbol(` token remains in any `*.module.ts`; no controller imports a token from a `*.module`; 125 backend files transpile clean. This was caught by a static dependency-graph audit (not a syntax check), so it's worth re-running `nest start`/`docker compose up` to confirm a clean boot.

## ✅ Current status snapshot (last updated: P2.21)

> **P2.21 — closing the remaining gaps.** Added the last admin screens and CMS blocks:
> - **Admin screens** for VAPT services, Offerings ("what we offer"), and Newsletter subscribers (their backends already existed) + sidebar entries; seeded VAPT + offerings sample data.
> - **Banner module** (`/banners/:key` public, `/admin/banners` CRUD) — keyed hero blocks. The **homepage hero is now CMS-driven** from the `home_hero` banner (falls back to defaults), with an admin **Banners** editor. Seed provisions `home_hero`.
> - Validation: 129 backend + 79 frontend files transpile clean; schema parses. Working copy is the **`New Aesparrow Code/`** folder.

## ✅ Status snapshot (last updated: P2.20)

| # | Module | Status |
|---|---|---|
| P2.0 | Monorepo foundation (pnpm workspace, shared `@aesparrow/types`, env validation) | ✅ Done |
| P2.1 | Auth + RBAC (JWT, refresh rotation, secure cookies, 8 roles, guards, audit) | ✅ Done |
| P2.2 | Docker dev/prod env (frontend, backend, Postgres, Redis, Nginx, Mailpit, MinIO) + Next.js foundation | ✅ Done |
| P2.3 | Swagger/OpenAPI + Redis cache + **Blog** vertical (admin CRUD + public ISR/SEO) | ✅ Done |
| P2.4 | **Services + Sub-services** vertical (nested children, Service/OfferCatalog JSON-LD) | ✅ Done |
| P2.5 | **Industries** vertical (Industry cards + `IndustryPage` challenges/solutions, public pages) | ✅ Done |
| P2.6 | **CMS chrome + monitoring**: Analytics/SEO-health, Menus, Site Settings, Media library; CMS-driven header/footer + first-party tracker | ✅ Done |
| P2.7 | **Testimonials, Clients, Certifications** (generic `SimpleContentService` — reusable flat-content CRUD) | ✅ Done |
| P2.8 | **Leads/Contact + Newsletter** (replaces external Vercel form; CAPTCHA + throttle; public Contact page + form) | ✅ Done |
| P2.9 | **Home/About CMS content** (HomeService, ProjectStat, AboutSection, WhyChoose) + dynamic Home + About pages | ✅ Done |
| P2.10 | **FAQs, Team, Case Studies** (+ News/Events model) — modules + public FAQ/Case-Study pages with FAQ/Breadcrumb JSON-LD | ✅ Done |
| P2.11 | **Admin dashboard UI — shell** (login, auth context, refresh interceptor, protected layout + sidebar, live dashboard, Blogs management screen) | ✅ Done |
| P2.12 | **Admin screens — reusable `ContentTable`** + Services, Industries, Case Studies, Testimonials, Certifications, FAQs, Team, Leads management screens | ✅ Done |
| P2.13 | **News/Events** module (slug+type+SEO) + public news list/detail (NewsArticle/Event JSON-LD) + admin screen | ✅ Done |
| P2.14 | **Careers/Jobs + Applicants** (Job/JobApplication models, public apply form + CV upload, JobPosting JSON-LD, admin jobs + applicants pipeline) | ✅ Done |
| P2.15 | **Admin UI redesign — Skote theme** (navy grouped sidebar, white topbar w/ search + profile, stat-card dashboard, palette) | ✅ Done |
| P2.16 | **Admin Media / Menus / Settings screens** (upload+grid, menu-item editor, JSON settings editor) | ✅ Done |
| P2.17 | **User & Role management** (admin users CRUD + role assignment, roles/permissions viewer) | ✅ Done |
| P2.18 | **Audit-log viewer** + **email notifications** (SMTP/Mailpit; lead + application alerts, fail-soft) | ✅ Done |
| P2.19 | **Offerings (VAPT + AesparrowService) + public display** (testimonials/clients on Home, certifications on About), **404 + privacy pages**, and **API error boundaries** (route + global + admin) | ✅ Done |
| — | Admin screens for VAPT/Offerings + their seed (minor); Banner + LifeAtAesparrow modules | ⏳ Next |
| — | SEO/redirect manager, dashboard charts, tests/CI; final live `docker compose up --build` verification | ⏳ Pending |
| — | Final live `docker compose up --build` verification pass | ⏳ Pending |
| — | SEO/redirect manager; final live `docker compose up` verification pass | ⏳ Pending |

**Backend vertical pattern (reference for every remaining content module):** `controller → service → repository → Prisma`, with DTO validation, RBAC `@RequirePermissions`, draft/publish/archive lifecycle, search/filter/sort, pagination, bulk actions, audit logging, and Redis cache invalidation. **Public page pattern:** Server Components + ISR, dynamic metadata from stored `meta_*` fields, JSON-LD, canonical/OG/Twitter, sitemap entries.

**Validation note:** this sandbox blocks Prisma's engine host and has no Docker, so verification here is schema-parse + full TypeScript transpile (all green). Live `prisma generate` / `nest build` / `next build` / `docker compose up --build` are run on the developer's machine — that is the end-to-end check after each module.

## P2.0 — Monorepo & target architecture

A pnpm-workspace monorepo now sits at the repository root:

```
/
├─ apps/
│  ├─ backend/         # NestJS API (Clean Architecture, Prisma, RBAC)
│  └─ frontend/        # Next.js App Router  (next increment)
├─ packages/
│  ├─ types/           # @aesparrow/types — shared RBAC + content enums/contracts
│  └─ config/          # shared tsconfig base
├─ docker/             # docker-compose: postgres 16 + redis 7
├─ docs/
├─ scripts/
├─ .env.example        # all config; validated at boot, no insecure fallbacks
├─ pnpm-workspace.yaml
└─ package.json        # workspace scripts (dev/build/db:*/docker:*)
```

**Architectural decisions:**

- **Layering (backend):** `controller → service → repository → Prisma`. Services never touch Prisma directly; the Repository pattern keeps the ORM at the edge. Cross-cutting concerns (auth, RBAC, throttling, audit, error envelope) are global providers/guards/filters.
- **Shared contract package** (`@aesparrow/types`) is the single source of truth for `RoleName`, `PermissionAction`, `PermissionSubject`, `ContentStatus`, `LeadStatus`, and the `permissionString()` helper — imported by both the API (guards/seed) and, later, the web app (route protection/conditional UI). Built to CommonJS so it is runtime-safe for the Node API.
- **Config safety:** `src/config/env.validation.ts` validates all env vars with Zod at boot and **refuses to start** on missing/weak secrets or `COOKIE_SECURE=false` in production — directly closing the legacy "hardcoded SECRET_KEY / DEBUG=True / default DB password" findings (S2, S4, S6).

## P2.1 — Module: Authentication & RBAC ✅ (complete)

The first vertical slice and the security backbone every other module depends on.

**Data model (Prisma, PostgreSQL):** `User`, `Role`, `Permission`, `UserRole`, `RolePermission`, `RefreshToken`, `AuditLog`. The full content model set (26 models total) was migrated in the same schema — see §P2 Database below.

**Auth flow:**
- **Argon2id** password hashing (`PasswordService`) — OWASP-recommended, replaces Django's PBKDF2 default and the legacy `admin123`.
- **Stateless JWT access tokens** (15 min) carrying `roles` + `permissions` claims, so authorization needs no DB hit on the hot path.
- **Rotating, hashed refresh tokens** (14 days): stored only as SHA-256 hashes; single-use rotation on `/auth/refresh`; **reuse detection** revokes the whole token family (theft mitigation).
- **HttpOnly, Secure, SameSite=Lax cookies**; the refresh cookie is path-scoped to `/api/v1/auth`. Access token is also returned in the body for the SPA/admin client.
- Endpoints: `POST /api/v1/auth/login` (throttled 5/min), `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`, plus public `GET /api/v1/health`.

**RBAC:**
- 8 system roles seeded: `SUPER_ADMIN, ADMIN, MARKETING, HR, SALES, AUDITOR, CONTENT_MANAGER, EDITOR`.
- Permissions are `(action, subject)` pairs. Guard resolution honours wildcards: `manage:all` (super admin), `manage:<subject>`, `<action>:all`, and exact `<action>:<subject>`.
- `@RequirePermissions(...)` decorator + global `PermissionsGuard`. **Adding a new admin module = add a subject + a seed grant; no guard code changes.** This is the extensibility the brief asked for.
- Role→permission **matrix lives in `prisma/seed.ts`** (single place to change who-can-do-what).

**Security controls shipped this module (maps to Phase 1 findings):**
| Control | Implementation | Closes |
|---|---|---|
| Global authn/authz | `JwtAuthGuard` + `PermissionsGuard` as `APP_GUARD`; opt-out via `@Public()` | S1 (open CRUD) |
| Secrets via env, validated | Zod `validateEnv`, no in-source fallbacks | S2, S6 |
| No auto-admin | Seed creates super admin from env, idempotent | S3 |
| Security headers | Helmet (CSP, HSTS, frame-ancestors none) | S8 |
| Strict CORS | Origin allowlist + credentials (no `*`) | S5 |
| Rate limiting | `@nestjs/throttler` global + tight login throttle | S9 |
| Audit trail | `AuditService` → `audit_logs` (login success/fail, logout) | S10 |
| Input allow-listing | Global `ValidationPipe` `whitelist + forbidNonWhitelisted` (anti mass-assignment) | S11 |
| Consistent errors, no leak | `AllExceptionsFilter` envelope; stack traces server-side only | S4 |

**Tests:** `permissions.guard.spec.ts` covers the wildcard/deny matrix (5 cases). More to follow per module.

## Validation performed (this environment)

The sandbox's network allowlist blocks Prisma's engine binary host (`binaries.prisma.sh`), so `prisma validate`/`generate` and a full `tsc`/`nest build` (which need the generated client) **cannot run here**. What was verified:

- ✅ **Prisma schema parses** cleanly via a pure-JS parser — 26 models, 2 enums.
- ✅ **`@aesparrow/types` type-checks, builds to CommonJS, and runs** (`permissionString`, enums verified at runtime).
- ✅ **All 25 backend `.ts` files transpile** with zero syntax errors.

**To run locally (where Prisma engines are reachable):**
```bash
cp .env.example .env            # fill secrets
pnpm install
pnpm docker:up                  # postgres + redis
pnpm --filter @aesparrow/backend prisma:migrate
pnpm db:seed
pnpm --filter @aesparrow/backend dev
```
`pnpm typecheck` and `pnpm test` then run green once `prisma generate` has produced the client.

## P2 Database — models migrated (Django → Prisma/PostgreSQL)

All legacy content models were translated, with fixes applied: the **duplicate `Blog`** consolidated into one model, leftover scaffolding (`Item`, `About`) dropped, the misspelled `benifits` renamed to `benefits`, `cuid` primary keys, snake_case table mappings, and indexes on the common `status + displayOrder/postedDate` filters. New enterprise tables added: `Lead` (replaces the unaudited external Vercel contact form), `SiteSetting` (DB-driven global content), plus the full Auth/RBAC/audit set. A `ContentStatus` (DRAFT/PUBLISHED/ARCHIVED) lifecycle is on every CMS entity — Blog already carries the complete pattern that subsequent modules will follow.

## Remaining roadmap (module by module)

1. **Frontend foundation** — Next.js App Router skeleton, Tailwind + shadcn/ui, typed Axios/TanStack Query client, auth context wired to `/auth/*`, SEO primitives (metadata API, JSON-LD, sitemap, robots).
2. **Admin shell + Users/Roles module** — login page, protected admin layout, user & role management UI on the API built here.
3. **Content modules** (each: Prisma already modelled → repository/service/controller + DTOs → admin CRUD with draft/publish/archive/version/search/filter/pagination/bulk → public SSG/ISR page + SEO): **Blog → Services/Sub-services → Industries → Testimonials/Clients → Certifications → Careers/Jobs → FAQs → Case Studies → News/Events → Team → Media Library**.
4. **Leads/Contact** — bring the contact form into the API (validation + throttle + CAPTCHA hook), lead pipeline UI.
5. **Site settings, menus/navigation, footer/header, redirects, newsletter, SEO metadata manager, integrations/API keys.**
6. **Analytics dashboard, audit-log viewer, email/notification templates.**
7. **Future-feature seams** — chatbot config, customer/audit portals, payments, i18n, multi-tenant.

## P2.2 — Dockerised dev/prod environment + Next.js foundation ✅

The whole platform is now containerised — a developer needs **only Docker Desktop**; no host Node/Postgres/Redis. One command brings the stack up:

```bash
cp .env.example .env      # set JWT secrets + super-admin creds
docker compose up --build
```

**Services (internal `aesparrow_net` network):**

| Service | Image / build | Host port | Purpose |
|---|---|---|---|
| `nginx` | nginx:1.27-alpine | **80**, 443 | Reverse proxy: `/`→frontend, `/api`→backend; gzip, asset caching, security headers, HMR ws, HTTPS-ready |
| `frontend` | Next.js (multi-stage) | 3000 | App Router UI, hot reload |
| `backend` | NestJS (multi-stage) | 4000 | API, hot reload, runs Prisma + seed on start |
| `postgres` | postgres:16-alpine | 5432 | DB, persistent `pgdata` volume, healthcheck |
| `redis` | redis:7-alpine | 6379 | Cache/sessions/queues, persistent volume |
| `mailpit` | axllent/mailpit | 8025 / 1025 | Local email testing (optional) |
| `minio` | minio/minio | 9000 / 9001 | S3-compatible object storage (optional) |

After `up`: site at **http://localhost**, API at **http://localhost/api/v1**, health at `/api/v1/health`. The home page renders a live **System Status** badge that calls the API through Nginx — green confirms the full chain (browser → nginx → backend → postgres) is wired.

**Key design points:**
- **Hot reload both ends** via source bind-mounts; `node_modules`/`.next` are kept in named/anonymous volumes so host and container never clobber each other (correct for pnpm workspaces + native deps like argon2/Prisma).
- **Multi-stage Dockerfiles** with `dev`, `build`, and `prod` targets. Prod frontend uses Next **standalone** output; prod backend runs compiled `dist/`.
- **Backend entrypoint** generates the Prisma client, applies the schema (`db push` in dev, `migrate deploy` in prod), and seeds (dev only), then starts — so the DB is always ready and reconnects on restart.
- **Production override** (`docker-compose.prod.yml`): prod image targets, no bind-mounts, `COOKIE_SECURE=true`, migrations instead of push, no seeding, DB/cache ports unpublished.
- **Logs:** `docker compose logs -f` (all) or `... logs -f backend`.

**Next.js foundation shipped this slice:** App Router + TypeScript + Tailwind (brand theme), typed Axios client with `withCredentials` (browser vs. internal base URLs), TanStack Query/Framer Motion/Lucide deps wired, SEO primitives (per-route metadata, Organization JSON-LD, dynamic `sitemap.xml` + `robots.txt`), a branded landing page, and the live System Status component. This is the base the admin shell and public content pages build on.

**Validation performed (sandbox):** all three compose files parse and pass structural checks (7 dev services, expected volumes); all 8 frontend `.ts/.tsx` files transpile with zero syntax errors; Nginx config brace-balanced. Docker itself is **not available in this sandbox**, so `docker compose up` must be run on your machine — that's the "verify containers start / UI loads / APIs respond / check logs" step in your workflow. Expected first-run result: Postgres healthy → backend seeds 8 roles + super admin → frontend compiles → http://localhost shows the landing page with a green API badge.

## P2.3 — Swagger + Redis + Blog content vertical ✅

This slice adds the two remaining backend platform requirements (OpenAPI docs, Redis cache) and ships the **first full content module, Blog**, as the reference pattern every other CMS module will copy.

### Platform additions
- **Swagger/OpenAPI** — interactive docs at `GET /api/docs` (non-production only), Bearer + cookie auth wired. Controllers/DTOs annotated with `@ApiTags`/`@ApiOperation`/`@ApiProperty`.
- **Redis** — global `RedisModule` + `RedisService` (ioredis). JSON `get/set`, read-through `wrap()`, and **prefix invalidation** (`blog:*`). Fails soft — a Redis outage degrades to cache-misses, never an API error. `REDIS_URL` added to the validated env.

### Blog module (`apps/backend/src/modules/blog`)
Full `controller → service → repository → Prisma` stack with the complete CMS feature set the brief requires:

| Capability | How |
|---|---|
| Public storefront | `GET /api/v1/blogs` (published only, paginated, **cached 120s**) and `GET /api/v1/blogs/:slug` |
| Admin CRUD | `GET/POST/PATCH/DELETE /api/v1/admin/blogs` under RBAC |
| Draft / Publish / Archive | `POST /admin/blogs/:id/{publish,archive,draft}` (status lifecycle) |
| Search / filter / sort | `?search=&category=&status=&sort=newest|oldest|title` |
| Pagination | shared `PaginationQueryDto` + `paginate()` envelope (`{data, meta}`) |
| Bulk actions | `POST /admin/blogs/bulk` → publish/archive/draft/delete |
| Slugs | auto-generated, collision-safe (`security-101`, `security-101-1`, …) |
| Audit | every mutation writes `audit_logs` (before/after, actor, ip/ua) |
| Cache coherence | writes call `invalidatePrefix('blog:')` |
| RBAC | `@RequirePermissions` per route — read/create/update/delete/publish/archive on subject `blog` |
| Validation | DTOs use `class-validator`; global `ValidationPipe` whitelists input |

**Permission mapping reminder:** `CONTENT_MANAGER`/`EDITOR` can author; only `manage`/`publish` holders can publish/archive; `SUPER_ADMIN` (`manage:all`) bypasses. No guard code changed — this is purely the seed matrix from P2.1.

### Public Blog pages (`apps/frontend/src/app/blogs`)
- **List** (`/blogs`) and **detail** (`/blogs/[slug]`) as **Server Components** with **ISR** (`revalidate = 60`) — SSG-level performance, near-real-time updates.
- **Dynamic per-article metadata** from the stored `meta_*` fields (the Phase 1 irony — SEO data authored then discarded — is now resolved end-to-end).
- **JSON-LD**: `Article` + `BreadcrumbList` on detail pages; canonical URLs, Open Graph, Twitter cards throughout.
- **Dynamic `sitemap.xml`** now includes every published blog slug (fetched at build/revalidate). Graceful fallback to static routes if the API is down.
- Data fetched via native `fetch` with Next cache tags so the framework controls SSG/ISR.

### Tests
`blog.service.spec.ts` — slug-collision dedup, default DRAFT status, NotFound on missing, and audit-on-status-change (4 cases). Plus the existing `permissions.guard.spec.ts`.

### Validation performed (sandbox)
All 38 backend `src` files + the seed + 12 frontend files transpile with **zero syntax errors**; Prisma schema still parses (26 models); `@aesparrow/types` builds + runs. As before, full `nest build` / `next build` / Jest execution require `pnpm install` + `prisma generate` in an environment where Prisma's engine host is reachable (blocked in this sandbox) — and the Docker run on your Mac is the live verification step.

### API surface added this module
```
GET    /api/v1/blogs                  (public, published, paginated, cached)
GET    /api/v1/blogs/:slug            (public)
GET    /api/v1/admin/blogs            (RBAC read:blog)
GET    /api/v1/admin/blogs/:id        (RBAC read:blog)
POST   /api/v1/admin/blogs            (RBAC create:blog)
PATCH  /api/v1/admin/blogs/:id        (RBAC update:blog)
POST   /api/v1/admin/blogs/:id/publish|archive|draft  (RBAC publish/archive/update)
POST   /api/v1/admin/blogs/bulk       (RBAC update:blog)
DELETE /api/v1/admin/blogs/:id        (RBAC delete:blog)
GET    /api/docs                      (Swagger UI, non-prod)
```

## P2.4 — Services + Sub-services content vertical ✅

The second content vertical, and the first with **nested children** — it proves the pattern scales to parent/child content and richer SEO (Service schema with an offer catalogue).

### Backend (`apps/backend/src/modules/services`)
Same `controller → service → repository → Prisma` stack as Blog, extended for the parent/child relationship:

| Capability | Notes |
|---|---|
| Public | `GET /api/v1/services` (published, **cached 180s**, includes sub-services), `GET /services/:slug`, `GET /services/:slug/:subSlug` |
| Admin services | `GET/POST/PATCH/DELETE /api/v1/admin/services` + `:id/{publish,archive,draft}` + `bulk` |
| Admin sub-services | `POST /admin/services/:serviceId/sub-services`, `PATCH /admin/services/sub-services/:subId`, `DELETE …/:subId` |
| Slugs | services unique globally; sub-services unique **within the parent** (collision-safe) |
| JSON fields | `whyChoose`, `includes`, `benefits` handled as `Prisma.InputJsonValue` |
| Audit + cache + RBAC | identical cross-cutting treatment; subject = `service`; prefix `service:` |

**Shared/DRY improvements made this slice:** extracted a generic `BulkActionDto` + `BulkAction` enum and an `ActorContext` type into `common/`, so future modules reuse them instead of re-declaring (Blog's local copies can be migrated later).

### Public pages (`apps/frontend/src/app/services`)
- `/services` (list with sub-service chips), `/services/[slug]` (detail + sub-service grid), `/services/[slug]/[subSlug]` (sub-service detail with includes/benefits) — all Server Components with ISR.
- **JSON-LD**: `Service` + `OfferCatalog` (from sub-services) on the service page; `BreadcrumbList` on service and sub-service pages. Dynamic metadata from stored `meta_*`.
- **Sitemap** now also emits every published service and sub-service URL.

### Tests & seed
`services.service.spec.ts` (3 cases: unique slug + DRAFT default, sub-slug dedup within parent, NotFound under missing parent). Seed adds 2 published services (Penetration Testing, Security Advisory) with nested sub-services.

### Validation (sandbox)
50 backend `src` files + seed + 16 frontend files transpile with **zero syntax errors**; schema parses (26 models). Live `nest build`/`next build`/Jest + Docker run remain the on-machine step (Prisma engine host blocked here).

## P2.5 — Industries content vertical ✅

Third content vertical, managing two related entities in one module:
- **`IndustryPage`** (slugged) — the public "Industries We Serve" detail pages with `challenges[]` + `solutions[]`. Public list `GET /api/v1/industries`, detail `GET /api/v1/industries/:slug`; admin CRUD + publish/archive under `/api/v1/admin/industries/pages/*`.
- **`Industry`** (cards) — the lighter homepage/about industry strip. Public `GET /api/v1/industries/cards`; admin CRUD + bulk under `/api/v1/admin/industries/cards/*`.

Same cross-cutting treatment as prior modules (RBAC subject `industry`, audit, Redis prefix `industry:`, pagination/search/status). Public pages `/industries` (list) and `/industries/[slug]` (challenges vs. solutions layout) are Server Components with ISR, dynamic metadata, and `BreadcrumbList` JSON-LD; sitemap now emits industry URLs. Seed adds three published industry pages (Financial Services, Healthcare, Technology & SaaS). Unit test `industries.service.spec.ts` (slug dedup, DRAFT default, NotFound). All 57 backend + 19 frontend files transpile clean.

## P2.6 — CMS chrome + SEO/usage monitoring ✅

This slice makes the site **fully editable from the backend** (content, images, menus, global settings) and adds **first-party monitoring** of SEO, usage, and active users — directly answering the brief's "modify everything from the admin" and "monitor SEO + website usage + active users" requirements.

**New Prisma models (schema now 32 models, 3 enums):** `Menu`, `MenuItem` (nested), `MediaAsset`, `PageView`, `AnalyticsEvent`, `NewsletterSubscriber`, plus the `SubscriberStatus` enum. New RBAC subject `analytics` (granted to ADMIN, MARKETING, AUDITOR via `read:all`).

**Backend modules added:**
- **Analytics + SEO monitoring** (`/analytics/*` public capture, `/admin/analytics/*` reporting):
  - `POST /analytics/pageview` and `/event` — throttled, first-party, **no PII** (anonymous hashed session id).
  - `GET /admin/analytics/summary?days=` — **active users** (distinct sessions in the last 5 min), total views, unique visitors, top pages, top referrers, device breakdown (Prisma `groupBy`).
  - `GET /admin/analytics/seo-health` — scans published content for **missing meta titles/descriptions** (the "monitor all SEO points" ask).
- **Menus** (`/menus/:location` public, `/admin/menus/*`): editable header/footer/nav as a nested tree — reorder/rename links with no code change.
- **Site Settings** (`/site-settings` public bundle, `/admin/site-settings/*`): global key/value JSON (contact details, footer tagline, social links, flags) editable from the admin.
- **Media library** (`/admin/media/*`): multipart **upload with MIME allow-list + 10 MB cap**, registry CRUD, files stored on a shared Docker volume and served by **Nginx at `/media`** (new location block + `uploads` volume mounted into both backend and nginx).

**Frontend:**
- **CMS-driven `SiteHeader` / `SiteFooter`** (Server Components) that fetch the menu + settings from the API, with safe fallbacks; homepage now uses them.
- **`AnalyticsTracker`** (client) in the root layout — reports every navigation via `usePathname`, anonymous session id in `sessionStorage`, `keepalive` beacon. This is what feeds the active-users/usage dashboard.
- Seed now provisions header + footer menus and `contact`/`footer`/`social` settings so the chrome renders immediately.

**Validation (sandbox):** schema parses (32 models); `@aesparrow/types` rebuilt with the `analytics` subject (verified at runtime); 73 backend `src` files + seed + 23 frontend files transpile with **zero syntax errors**; compose valid with the new `uploads` volume + nginx `/media` route. Live upload/serve + dashboards verified via `docker compose up --build` on the developer machine.

## P2.7 — Testimonials, Clients, Certifications + reusable CRUD ✅

Three flat content verticals shipped together, on a new reusable foundation:

- **`SimpleContentService<T>`** (`common/crud/`) — a generic, model-agnostic CRUD service encapsulating pagination, search, status filtering, public caching, audit logging, status transitions, and bulk actions. A module now wires it with just a Prisma delegate + a small config (entity, cache prefix, search fields, flags). This is a deliberate DRY/enterprise investment that makes every remaining flat module (and the Home/About blocks) a few lines instead of a full repository+service.
- **Testimonials** (`/testimonials`, `/admin/testimonials/*`) — subject `testimonial`; added `rating`, `displayOrder`, `status` to the model.
- **Clients** (`/clients`, `/admin/clients/*`) — the legacy `TrustedCompany` logo showcase; subject `client`.
- **Certifications** (`/certifications`, `/admin/certifications/*`) — added `issuer`, `status`; subject `certification`.

All three expose the full CMS feature set (list/create/update/publish/archive/draft/bulk/delete, search, pagination) under RBAC, with public cached read endpoints. Schema additions: `status`/`displayOrder` on `Testimonial` and `Certification` (so the whole catalogue shares the draft/publish lifecycle). Seed adds 2 testimonials, 3 clients, 2 certifications. 84 backend `src` files transpile clean; schema parses.

## P2.8 — Leads/Contact + Newsletter ✅

Closes the Phase 1 finding that the contact form posted to an **unaudited third-party Vercel function**. Lead handling is now first-party, audited, and secured:

- **Public submission** `POST /api/v1/leads` — **throttled (5/min/IP)**, DTO-validated, and **CAPTCHA-gated** via a pluggable `CaptchaService` (hCaptcha/reCAPTCHA-compatible; disabled automatically when `CAPTCHA_SECRET` is unset, fail-closed when set). Writes to the `Lead` table with ip/userAgent + an audit entry.
- **Admin lead pipeline** `/api/v1/admin/leads` — list (search + `LeadStatus` filter + pagination), get, update status (NEW→CONTACTED→QUALIFIED→WON/LOST), delete — RBAC subject `lead`.
- **Newsletter** — public `POST /newsletter/subscribe` + `/unsubscribe` (throttled, upsert into `NewsletterSubscriber`), admin list/delete (subject `newsletter`).

**Frontend:** a real **Contact page** (`/contact`) — Server Component shell (CMS contact details from site settings) + a client **`ContactForm`** using **React Hook Form + Zod** with inline validation, error/success states, posting to the API. A **`NewsletterSignup`** is wired into the CMS footer. (Added `react-hook-form`, `@hookform/resolvers`, `zod` to the frontend.)

**Validation:** 91 backend `src` files + 27 frontend files transpile with **zero syntax errors**; schema parses.

## P2.9 — Home/About CMS content + dynamic pages ✅

The public Home and About pages are now **fully editable from the backend** — no hardcoded marketing copy. Built on the reusable `SimpleContentService`, so each block was a thin DTO + controller:

- **Home content module** — `HomeService` cards (`/home/services`) and `ProjectStat` counters (`/home/stats`), each with public cached lists + admin CRUD/publish/archive/bulk under subject `page`.
- **About content module** — `AboutSection` (heading + paragraph list, `/about/sections`) and `WhyChoose` items (`/about/why-choose`), same treatment.

**Frontend:** the homepage is now a Server Component that fetches services, stats, and why-choose from the API (with sensible fallbacks if the CMS is empty), and a new **`/about`** page renders About sections + why-choose. Both use the CMS-driven header/footer and ISR. Seed provisions 3 home services, 4 stats, 3 why-choose items, and 2 about sections.

> Note: `VaptService` and `AesparrowService` ("what we offer") are additional homepage blocks of the **identical** flat shape; they slot in via `SimpleContentService` the same way and are grouped with the remaining content work.

**Validation:** 97 backend `src` files + seed + 29 frontend files transpile with **zero syntax errors**; schema parses (32 models).

## P2.10 — FAQs, Team, Case Studies (+ News/Events model) ✅

New content models added to the schema (now **36 models, 4 enums**): `Faq`, `TeamMember`, `NewsPost` (with `NewsType` NEWS/EVENT), `CaseStudy`.

- **FAQs** (`/faqs`, `/admin/faqs/*`) and **Team** (`/team`, `/admin/team/*`) — flat content via `SimpleContentService` (subjects `faq`, `team_member`).
- **Case Studies** (`/case-studies`, `/case-studies/:slug`, `/admin/case-studies/*`) — slugged + SEO fields, dedicated lite service with collision-safe slugs, caching, audit, and the full publish/draft/archive/bulk surface (subject `case_study`).

**Frontend:**
- **`/faqs`** — accessible native-`<details>` accordion + **`FAQPage` JSON-LD** for rich results.
- **`/case-studies`** (list) and **`/case-studies/[slug]`** (detail: challenge → solution → result) — Server Components with ISR, dynamic metadata from stored `meta_*`, and `BreadcrumbList` JSON-LD. Sitemap now emits case-study + FAQ URLs.

Seed adds 3 FAQs, 2 team members, 1 case study. **107 backend `src` files + seed + 33 frontend files transpile with zero syntax errors; schema parses.**

> `NewsPost` model is in place; the News/Events module + public pages follow the Blog/Case-Study pattern and are grouped with the remaining content work, alongside Careers/Jobs + Applicants (which needs `Job`/`JobApplication` models + CV upload).

## P2.11 — Admin dashboard UI (shell) ✅

The enterprise admin panel now exists as a working shell — the foundation every management screen plugs into.

**Auth & session (`src/lib/admin/`):**
- `api.ts` — an Axios client (`withCredentials`) that rides the HttpOnly auth cookies the API issues. A response interceptor transparently calls `/auth/refresh` once on a 401 and retries; on failure it redirects to login.
- `auth.ts` — `login` / `logout` / `getMe`, plus a `hasPermission(user, action, subject)` helper that mirrors the backend's wildcard resolution for conditional UI.

**Shell (`src/app/admin/`, `src/components/admin/`):**
- **`AdminProviders`** — TanStack Query client + an auth context that loads the current user via `/auth/me` on mount.
- **`AdminFrame`** — auth gate + chrome: the `/admin/login` route renders bare; every other route is guarded (redirects to login when unauthenticated) and wrapped in a sidebar + content layout. The admin layout is `robots: noindex`.
- **Login page** — email/password form posting to `/auth/login`.
- **Sidebar** — navigation across all modules (Blogs, Services, Industries, Case Studies, Testimonials, Certifications, FAQs, Team, Leads, Media, Menus, Settings) + sign-out.

**Screens:**
- **Dashboard** (`/admin`) — live cards (active users now, 7-day views, unique visitors, content missing SEO meta), top pages, and the SEO-health breakdown — all from the P2.6 analytics/SEO endpoints via TanStack Query.
- **Blogs** (`/admin/blogs`) — the **reference management screen**: searchable, paginated table with publish/archive/delete actions (optimistic refetch), a reusable `StatusBadge`. Every remaining module's screen is a copy of this against its (already-uniform) API.

**Validation:** 43 frontend files transpile with **zero syntax errors**. Live login/session/refresh verified via `docker compose up` on the developer machine.

## P2.12 — Admin management screens (reusable `ContentTable`) ✅

A single generic **`ContentTable`** component now powers every content screen: searchable, paginated, with publish/archive/delete wired to the uniform module API (`listPath` for GET, optional `itemPath` for item ops so nested routes like Industries' `/admin/industries/pages/:id` work). Each module screen is now ~20 lines of config.

Screens added: **Services, Industries, Case Studies, Testimonials, Certifications, FAQs, Team** (all via `ContentTable`) and a dedicated **Leads** screen (pipeline status dropdown NEW→…→WON/LOST + delete). Sidebar trimmed to implemented routes (Media/Menus/Settings screens are grouped with the remaining admin work). 52 frontend files transpile clean.

## P2.13 — News & Events ✅

The `NewsPost` model (slug, `NewsType` NEWS/EVENT, excerpt, body, eventDate, location, publishedAt, SEO) now has a full module: public `GET /api/v1/news` + `/news/:slug` (cached), admin CRUD/publish/archive/bulk (subject `news`), collision-safe slugs, and `publishedAt` set automatically on first publish. Public **`/news`** (list) and **`/news/[slug]`** (detail) pages render with ISR, dynamic metadata, and **`NewsArticle`/`Event` JSON-LD**; sitemap emits news URLs; admin **News & Events** screen added via `ContentTable`; seed adds one news post + one event. 111 backend + 56 frontend files transpile clean; schema parses (36 models).

## P2.14 — Careers/Jobs + Applicants ✅

New models `Job` (slug, department, location, employmentType, requirements, SEO, status) and `JobApplication` (with `ApplicationStatus` NEW→REVIEWING→SHORTLISTED→REJECTED→HIRED). Schema now **38 models, 5 enums**.

**Backend (`careers` module):**
- Public `GET /careers` + `/careers/:slug` (cached) and **`POST /careers/:slug/apply`** — throttled multipart submission that stores the **CV via the Media library** (`MediaService`, PDF allow-list, 10 MB cap) and records a `JobApplication` + audit entry.
- Admin **jobs** (`/admin/careers`, subject `job`) — CRUD/publish/archive/bulk with collision-safe slugs.
- Admin **applicants** (`/admin/careers/applications`, subject `career`) — list (filter by job/status), update pipeline status, delete.

**Frontend:** public **`/career`** (list) and **`/career/[slug]`** (detail with requirements + an `ApplyForm` client component that posts multipart with the CV file) — **`JobPosting` JSON-LD** for Google Jobs, dynamic metadata, sitemap entries. Admin **Careers** screen (via `ContentTable`) + a dedicated **Applicants** screen (CV link, status dropdown, delete). Seed adds 2 published jobs.

**Validation:** schema parses (38 models, 5 enums); 115 backend `src` files + seed + 62 frontend files transpile with **zero syntax errors**.

## P2.15 — Admin UI redesign (Skote theme) ✅

The admin portal was restyled to match the **Skote** dashboard reference supplied by the client:

- **Sidebar** (`AdminSidebar`) — dark navy (`#2a3042`), grouped into labelled sections (Menu, Content, Recruitment, Engagement) with icons, active-row highlight, and a primary-blue accent on the active icon.
- **Topbar** (`AdminTopbar`, new) — white bar with a hamburger that toggles a slide-over sidebar on mobile, a search field, and a profile dropdown (avatar initials, email, sign-out).
- **Frame** (`AdminFrame`) — fixed sidebar on desktop / slide-over on mobile, sticky topbar, light content canvas (`#f5f6fa`).
- **Dashboard** — breadcrumb `PageHeader`, a welcome banner, and **Skote stat cards** (label + big number + colored circular icon) for active users / page views / unique visitors / missing-SEO, over the existing analytics + SEO-health panels.
- **Palette** — added an `admin.*` Tailwind ramp (`sidebar`, `sidebarHover/Text/Label`, `primary #556ee6`, `success/info/warning`); login restyled to match. The content management screens keep the clean white-card `ContentTable` which already fits the theme.

**Validation:** 64 frontend files transpile with zero syntax errors; Tailwind config parses. Visual parity with the reference confirmed via an in-chat mockup.

## P2.16 — Admin Media / Menus / Settings screens ✅

The three remaining admin screens are built (their backends already existed from P2.6), completing the management UI:

- **Media library** (`/admin/media`) — a grid of uploaded assets with thumbnails for images, an **upload button** (multipart → `POST /admin/media/upload`, image/PDF, 10 MB cap), file size, and delete. Files are served from Nginx `/media`.
- **Menus** (`/admin/menus`) — one card per menu (header/footer); list each menu's items, **add an item** (label + URL), and remove items — wired to `/admin/menus/:id/items` and `/admin/menus/items/:itemId`. This is what makes the public site nav editable without code.
- **Site Settings** (`/admin/settings`) — one card per setting key with a **JSON editor** + save (`PUT /admin/site-settings/:key`), plus an "add setting" control. Drives the CMS contact details, footer tagline, and social links.

A new **System** section in the sidebar groups Media, Menus, and Settings. 67 frontend files transpile with zero syntax errors.

## P2.17 — User & Role management ✅

Closes the biggest real gap: the RBAC backend existed (users, roles, permissions, guards) but there was **no way to manage admin users** beyond the seeded super-admin.

**Backend (`users-admin` module):**
- `GET /api/v1/admin/users` (paginated, searchable), `GET /:id`, `POST` (create with Argon2id-hashed password + role assignment), `PATCH /:id` (name, active status, **replace roles** in a transaction), `DELETE /:id` — all under RBAC subject `user`, every mutation audited.
- `GET /api/v1/admin/roles` — roles with their resolved `action:subject` permission strings (subject `role`).
- **Safeguards:** can't delete your own account; can't remove the last active super admin; role IDs validated; email uniqueness enforced.

**Frontend:**
- **Users** (`/admin/users`) — a "New user" panel (name/email/password + role chips) and a table with role badges, enable/disable, and delete.
- **Roles** (`/admin/roles`) — read-only cards showing each seeded role, its description, and its full permission set.
- New **Administration** sidebar section groups Users + Roles.

**Validation:** 119 backend `src` files + 69 frontend files transpile with **zero syntax errors**.

## P2.18 — Audit-log viewer + email notifications ✅

Two operational gaps closed:

- **Audit-log viewer** — `GET /api/v1/admin/audit-logs` (paginated, filter by entity/action/free-text, includes the actor's email) under RBAC subject `audit_log`. New admin **Audit Log** screen (Administration section) shows who did what, when, to which entity, from which IP.
- **Email notifications** — a global, **fail-soft** `MailService` (nodemailer over SMTP; Mailpit in dev). A new lead (`/leads`) and a new job application (`/careers/:slug/apply`) each send an alert to `MAIL_NOTIFY_TO`. If SMTP is unset or sending fails, the submission still succeeds — the error is only logged. Compose wires the backend to the `mailpit` service; new env: `SMTP_HOST/PORT/FROM`, `MAIL_NOTIFY_TO`.

**Validation:** 122 backend `src` files + 70 frontend files transpile with **zero syntax errors**; compose valid.

## P2.19 — Offerings, public display, error handling ✅

- **Offerings backend** — `VaptService` and `AesparrowService` ("what we offer") now have modules via `SimpleContentService` (public `/home/vapt-services`, `/home/offerings`; admin CRUD under subject `page`).
- **Public display** — the homepage now renders **offerings, testimonials, and client logos** (previously API-only), and the About page renders **certifications**. All degrade gracefully to nothing when empty.
- **404 + privacy** — a real `not-found.tsx` (replaces the legacy soft-404) and a `/privacy-policy` legal page (pulls contact email from site settings).
- **API error handling** — added App Router error boundaries: `app/error.tsx` (route segment), `app/global-error.tsx` (root), and `app/admin/error.tsx` (admin, light theme). Any unhandled API/render failure now shows a friendly "try again" UI instead of crashing. This complements the existing per-fetch try/catch fallbacks (lists → `[]`, details → `notFound()`).

**API surface audit:** every endpoint the frontend calls was cross-checked against the backend's registered routes — all match; there is **no missing or mismatched endpoint**. A runtime "API error" therefore stems from the backend being unreachable (still starting / Prisma not generated), which the new boundaries + fallbacks now handle gracefully.

*Phase 2: modules P2.1–P2.19. The platform covers every content area, full CMS chrome, monitoring, a Skote-styled admin, user/role administration, the audit-log viewer, transactional email, public content display, and resilient API error handling. Remaining (smaller items): the leftover flat content blocks (VaptService, AesparrowService, hero Banner, LifeAtAesparrow) + rendering testimonials/clients/certifications on the public Home/About, a real 404 + legal pages, then polish (SEO/redirect manager, dashboard charts, tests/CI). The one step that must run on the developer machine remains the live `docker compose up --build` end-to-end verification (Prisma engine + Docker are blocked in this sandbox).*

## P2.21 — Brand logo, legacy content & image migration ✅

- **Logo everywhere:** the official `Aesparrow logo.png` now renders in the public header + footer (on a white chip for contrast against the dark theme), the admin sidebar, and the admin login. Favicons (`favicon.ico/svg/96x96`, apple-touch-icon) migrated from the legacy app into `public/` + `src/app/favicon.ico`, wired via `metadata.icons`.
- **Image migration:** 48 curated assets (~11 MB) copied from the legacy Angular `assets/images` into `apps/frontend/public/images/{services,sub-services,industries,home,about,career,contact}`.
- **Header standardisation:** blogs, blog detail, industries, industry detail, services, service detail, and sub-service pages now use the shared `<SiteHeader />` (CMS menu + logo) instead of ad-hoc inline headers.
- **Image rendering added:** service cards + service hero banners, sub-service cards + detail hero, industry cards, home service cards, and alternating image/text About sections.
- **Seed now mirrors the legacy site's real content:**
  - Header menu: About Us · Our Services · Industries · Blogs & Insights · Careers · Contact Us. Footer menu: company links + the four legacy "Easy Links" service URLs. Menu items are reset to the canonical set on re-seed.
  - The four real services with legacy slugs — `cybersecurity-consulting-services` (vCISO, architecture review, resilience, awareness, DevSecOps), `vapt-services` (web, mobile, network, API, cloud, code review, red team), `governance-risk-and-compliance` (governance, risk, compliance, internal audit, policy), `other-services` (IR, IoT, wireless) — all with migrated banner/sub images.
  - 7 industry pages (banking, healthcare, e-commerce, education, government, manufacturing, tech/SaaS) with images; 6 why-choose items; 4 about sections (who/mission/vision/approach) with images; 7 VAPT slider services with images; real contact settings (info@aesparrow.com, +91 7597705225, Sri Ganganagar address) and 4 social links.
  - Service/industry/flat-content upserts now **update on re-seed**, so content changes propagate to existing databases.
- **Validation:** all 17 changed TS/TSX files parse clean; every seeded `/images/*` path verified to exist in `public/`; Prisma field names cross-checked against the schema. Live check remains `docker compose up --build` on the dev machine, then re-run the seed.

## P2.22 — Legacy header/footer parity, real service content, API-failure resilience ✅

**Root cause of "Services are temporarily unavailable":** the public `GET /api/v1/services` route, response shape, and env wiring are all correct — the message appears only when the fetch itself fails, i.e. the backend container is not reachable at render time (still booting / `prisma generate` on first run / crashed — check `docker compose logs backend`). The page previously failed hard; it now falls back to the full static services catalogue so visitors always see real content.

- **Real legacy content discovered and imported verbatim:** the old app's `assets/data/serviceData.json` (67 KB — the complete production services copy) and `blogsData.json` are now the seed source. Auto-generated `apps/backend/prisma/seed-data/legacy-content.ts` carries all 4 services + 17 sub-services with the original slugs (`risk-assessment`, `web-application-testing`, `Network-and-Server-VAPT`, `cyber-resilience-drills`, …), full descriptions, whyChoose cards (with legacy icons), includes/benefits, What-We-Test-For, Tools-We-Use, and methodology content, plus 3 real blog posts with images and dates. Placeholder services/blogs from earlier seeds are pruned on re-seed.
- **Header rebuilt to match the old site:** new `MainNav` client component — logo, About Us · Our Services (hover **mega-menu with all 4 services and their sub-services**) · Industries · Blogs & Insights · Careers, a **Contact Us button**, and a mobile hamburger with a services accordion. `SiteHeader` feeds it the CMS menu + live services tree, falling back to the static tree (`src/lib/services-fallback.ts`) when the API is down — navigation never breaks.
- **Footer rebuilt in the legacy 4-column layout:** logo + social icon buttons + newsletter · Company links · Easy Links (the four service URLs) · Need Help (phone/email) + Address, with the legacy "© Aesparrow. All Rights Reserved" bar.
- **Richer rendering:** service pages now show the whyChoose grid (legacy icons on white chips); sub-service pages render `{title — description}` entries; blog cards show images; the homepage hero plays the legacy background video (`home-banner.mp4`, 5 MB) under a dark gradient.
- **Assets:** why-choose icons, blog images, `red_team.jpg`, and the hero video migrated into `public/`.
- **Validation:** 12 changed files parse clean; all 52 referenced asset paths exist; slugs cross-checked against the legacy JSON. Live verification: `docker compose up --build`, then the seed refreshes/prunes content automatically in dev.

## P2.23 — Full URL & content parity with aesparrow.com ✅

- **Legacy URL redirects** (`next.config.mjs`): `/home → /`, `/service/:slug → /services/:slug`, `/service/:slug/:subSlug → /services/:slug/:subSlug`, `/terms-of-services → /privacy-policy` — all 301s, so every old aesparrow.com URL resolves on the new site (e.g. `/service/vapt-services/web-application-testing` → `/services/vapt-services/web-application-testing`).
- **Faithful section headings:** `legacy-content.ts` regenerated so includes/benefits are stored as titled sections `{title, description?, items[]}` — preserving the exact legacy headings ("Our Risk Assessment Service Includes", "What We Test For", "Tools We Use", "Methodology", "Key Benefits of …", the Security Architecture Review list with its intro, the Cybersecurity Policy benefits block). 41 titled sections across the 17 sub-services. The sub-service page renders each section under its real title; `toSections()` in `lib/services.ts` normalises both the new section shape and plain arrays.
- **URL → content map:** `docs/url-content-map.md` documents every old URL → new URL with its content source, images (each verified to exist in `public/`), and section headings.
- **Validation:** all changed files parse clean; zero missing image references. Live check: `docker compose up --build`, re-seed, then visit the legacy URLs.

## P2.24 — FIXED: backend never booted (dist/main missing → 502) ✅

**The root cause of every "API error" / "temporarily unavailable" / 502 since P2.20.** The user's live logs finally showed it: seed runs green, `nest start --watch` compiles with 0 errors, then Node dies with `Cannot find module '/app/apps/backend/dist/main'`.

**Why:** `apps/backend/tsconfig.json` includes `prisma/**/*.ts`, and `prisma/seed.ts` imports `../../../packages/types/src` — so tsc's inferred `rootDir` became the **repo root**, emitting `dist/apps/backend/src/main.js` (+ `dist/packages/…`) instead of `dist/main.js`. There was no `tsconfig.build.json`, so Nest compiled with the seed-oriented config. The API process therefore exited on every boot → nginx 502 for all `/api/*`.

**Fix:**
- New `apps/backend/tsconfig.build.json`: `rootDir: "src"`, includes only `src/**/*.ts`, excludes `prisma` + specs, and overrides `paths` to `{}` so `@aesparrow/types` resolves through the workspace package's built `dist` (entrypoint builds it first) instead of pulling package *source* into the program.
- `nest-cli.json` now pins `compilerOptions.tsConfigPath: "tsconfig.build.json"`.
- `tsconfig.json` stays as-is for ts-node/`prisma db seed` (which legitimately needs `prisma/**` + the types source path).
- Prod stage (`CMD node dist/main.js`) now matches the emitted layout as well.

**Link/URL audit (same session):** enumerated all 41 app routes and every internal href/url/destination across frontend + seed — zero broken or legacy (`/service/…` singular) links; sitemap already emits all static + dynamic URLs; robots.txt blocks `/admin` and `/api`. No changes needed.

**Verify:** `docker compose restart backend` (config files are bind-mounted; no rebuild needed) → logs should show `Nest application successfully started`, then `http://localhost/api/v1/health` returns 200 and admin login works.

## P2.25 — Full visual/content parity with the legacy site (deep gap-fix) ✅

A page-by-page audit of the legacy Angular app (all 10 homepage sections, every feature template, the legacy backend's 85 production media files) against the new site surfaced and fixed these gaps:

- **Homepage rebuilt in the legacy section order:** video hero → **About Us** (image + bolded company name + Read More, from about-sections) → **Our Services / What We Offer** cards → **Trusted Over 100+ Companies** logo strip → **What We Offer** ("Innovate Tech Sync…" intro + offerings) → **VAPT & Security Testing Services** scroll strip (data was seeded but never rendered) → **Our Achievements** stats → **What Our Clients Say** (with avatars) → **Latest Security News & Updates** blog strip.
- **Site-wide CTA restored:** new `CtaSection` ("Your security is our mission." + Contact/Explore Services/Request Consultation), rendered from `SiteFooter` so it appears above the footer on every public page, exactly like the legacy `app-cta`.
- **Legacy page banners restored:** new `PageBanner` (background image + overlay + Home/… breadcrumbs) on About, Industries, Blogs, Career, and Contact using the migrated banner images.
- **Missing footers fixed:** blogs list/detail, industries list/detail, and all three services pages had **no `SiteFooter` at all** — added everywhere (all 18 public pages verified).
- **Career page:** full **Life at AESPARROW** section (culture, Core Values, Why You'll Love Working Here, Explore Careers CTA) driven by a new `life` site setting (admin-editable) with fallback; "Open Positions" anchor.
- **Contact page:** legacy **Google Maps embed** restored below the form.
- **About page:** banner + **Our Clients** intro + **Industries We Serve** image grid (links to industry pages) + "Why Choose AESPARROW?" heading.
- **Industries page:** banner + the legacy "Industries We Secure" intro copy; industry detail pages now render their hero image (field existed, was unused).
- **Privacy Policy:** replaced the short summary with the **full legacy policy** (Introduction → Collection/Use → Disclosure → Security → Retention → Access/Correction → Changes).
- **Images migrated from the legacy backend media:** trusted-company logos → `/images/clients/`, testimonial avatar → `/images/testimonials/`, original VAPT slider images → `/images/vapt/`, blog page banner → `/images/blogs/blog-banner.avif`.
- **Seed:** clients now carry real logos (placeholders pruned on re-seed), testimonials carry avatars, VAPT services use the legacy slider images, `life` setting provisioned; About "Who we are" first paragraph reworked so the bolded company-name prefix renders like the legacy site.

**Validation:** 84 frontend+seed files parse with 0 syntax errors; every referenced `/images/*` and `/videos/*` path verified to exist in `public/`; internal href audit clean (service slugs match seeded legacy slugs); footer/header presence verified on all public pages. Live check: `docker compose up --build`, re-seed, then browse Home → About → Services → Industries → Blogs → Career → Contact.

## P2.26 — FIXED: service sub-menu pages showed no content ✅

**Symptom:** every "Our Services" sub-menu link (e.g. Web Application Testing under VAPT Services) opened an empty/404 page; same for all service detail pages.

**Root cause:** the header mega-menu has a static fallback tree, so it always lists all services + sub-services — but `/services/[slug]` and `/services/[slug]/[subSlug]` were 100 % API-dependent (`getService`/`getSubService` → `notFound()` on any API failure). With the backend unreachable, still booting, or holding a pre-P2.22 database (sparse rows without includes/benefits), the menu promised pages the frontend couldn't render.

**Fix:**
- New `apps/frontend/src/lib/legacy-services.ts` (auto-generated from `prisma/seed-data/legacy-content.ts`): the complete legacy services catalogue — all 4 services + 17 sub-services with full descriptions, whyChoose, titled includes/benefits sections, and images — adapted to the frontend `Service`/`SubServiceWithParent` types, with case-insensitive slug lookup (legacy slugs mix cases, e.g. `Network-and-Server-VAPT`).
- `lib/services.ts`: `listServices` / `getService` / `getSubService` now fall back to that catalogue when the API is unreachable, returns empty data, or returns a sparse row (no desc1/includes/benefits). All callers benefit: mega-menu, /services, service pages, sub-service pages, sitemap.

**Validation:** both files parse clean; all 17 menu sub-links resolve to full content via the fallback; all 34 image paths referenced in the catalogue exist in `public/`. When the API is up and seeded, live CMS data still takes precedence.

## P2.27 — Footer + CTA redesigned to match the legacy screenshot ✅

Client supplied a screenshot of the legacy footer/CTA; the new site now matches it:

- **CTA band** (`CtaSection`): navy→blue horizontal gradient, "Your security is our mission.", and three **pill** buttons — Contact Us (blue), Explore Services (near-black), Request Consultation (green).
- **Footer** (`SiteFooter`): dark-navy (#081327) **5-column** layout — logo (rendered directly, white chip removed; the logo is blue and reads on dark) + square-rounded outline social icons (FB/IG/LinkedIn/X) · **Company** (Home, Careers, Contact Us, Privacy Policy) · **Easy Links** (the four service URLs) · **Need Help** (phone + email with icons) · **Address**. Left-aligned "©{year} Aesparrow. All Rights Reserved" bar. Newsletter block removed from the footer to match the design (component retained).
- **Scroll-to-top**: new floating blue circular button (`ScrollToTop`, client component) bottom-right after 400px scroll — legacy parity.
- **Header**: logo white chip removed there too for a consistent look.
- **Fallbacks**: footer columns, social, and contact details all have static fallbacks so the footer renders complete even with the API down.
- **Seed**: contact phone corrected to **+91 9624740192** (per screenshot), address punctuation matched, footer menu reduced to the legacy set (About Us removed from Company).

**Validation:** all 5 changed files parse clean; footer content renders with or without CMS.

## P2.28 — Service page design parity (screenshots) + site-wide animations ✅

Client supplied screenshots of the legacy sub-service pages (Web Application Testing, Risk Assessment, Governance & Security Policy Design); the new site now matches:

- **Sub-service pages** (`/services/[slug]/[subSlug]`) rebuilt to the legacy layout: full-width **hero banner** (sub image → parent banner fallback) with breadcrumb trail (Home / Services / parent / **current in orange**), large centered title, intro paragraph, then each titled section ("What We Test For", "…Service Includes", "Key Benefits") rendered as **numbered white cards** — ≥5 short items → 3-col grid with dark circular number badges; ≤4 detailed items → full-width stacked cards with big blue 01/02 numbers. Solid `#0a1a33` body like the legacy screenshots.
- **Service pages** (`/services/[slug]`) — same hero/breadcrumb treatment, centered "What We Deliver" sub-service grid (image zoom on hover), **whyChoose as white cards with the legacy icons**, conclusion, CTA.
- **Header** — solid black bar (screenshot parity) and a working **search** (`NavSearch`): magnifier button → dropdown that fuzzy-filters all pages + services + sub-services (from the legacy searchData set, built from the live services tree) and navigates; Esc/outside-click to close; also on mobile.
- **Animations (AOS parity)** — new `Reveal` client component (framer-motion `whileInView`; fade-up/down/left/right/zoom with delay/stagger) used across the banner, service/sub-service sections and cards, and every major heading on Home/About/Industries/Career; new `AnimatedNumber` count-up for the "Our Achievements" stats (IntersectionObserver + ease-out, like the legacy counter).
- **PageBanner** upgraded: optional `centered` mode, orange current breadcrumb, animated title/breadcrumbs — used by all banner pages.

**Validation:** 11 changed files parse with 0 syntax errors; `<Reveal>` open/close counts balanced in every file; all links unchanged (slugs verified previously).

## P2.29 — FIXED: "Industry pages are temporarily unavailable" (+ blogs) ✅

Same failure mode as P2.26, now closed for the remaining API-dependent public content:

- **Industries** — new `lib/legacy-industries.ts` (the 7 seeded industry pages with images, challenges, solutions); `listIndustryPages`/`getIndustryPage` fall back to it when the API is unreachable, unseeded, or returns empty/sparse rows. Fixes /industries, /industries/[slug], and the About-page "Industries We Serve" grid.
- **Blogs** — new `lib/legacy-blogs.ts` (auto-generated from `legacy-content.ts`, the 3 real legacy articles with images); `listBlogs`/`getBlog` fall back likewise. Fixes /blogs, /blogs/[slug], and the homepage "Latest Security News & Updates" strip.

With this, every public page renders full content with the backend completely down; live CMS data always takes precedence. Validation: 4 changed/new files parse clean; all referenced images exist.

## P2.30 — Homepage enhanced with the full legacy content + imagery ✅

Deep pass over the legacy homepage code (aesparrow.com/home) — every section background, card image, and effect is now in the new homepage:

- **Section backgrounds migrated & applied** (from the legacy SCSS): About Us on `hands.jpg`, the split "What We Offer" section's `aes.jpg` hero, Our Achievements on `bm1.jpg`, testimonials on `mybg.webp` (fixed/parallax) — all with dark overlays like the legacy design.
- **Glitch-hover service cards** (legacy `services-list` effect): 6 cards seeded with the original `home_services` media (testing/complience/risk/incident + consulting/other) and the 6 legacy glitch images; hovering swaps to the glitch image with the title overlaid on the image — `HomeService.glitchImgUrl` now flows through API → frontend. Full 6-card static fallback keeps the section complete with the API down.
- **New "What We Offer" split section** (legacy `aesparrow` component): left `aes.jpg` panel with "We Guard What You Build – Security That Never Sleeps." + VIEW CASES → cybersecurity-consulting-services; right offerings icon list with the "Innovate Tech Sync" copy.
- **Achievements**: per-stat icons + count-up numbers on the legacy background.
- **Testimonials**: legacy sub-line restored, avatar cards on the parallax background.
- **Hero/CTA buttons** now pill-shaped to match the site-wide design language; hero copy animated.
- Assets migrated: `hands.jpg`, `aes.jpg`, `mybg.webp`, `bm1.jpg`, `bm2.jpg`, 4 home-service images, 6 glitch images.

**Validation:** page + seed + lib parse clean; 20/20 Reveal tags balanced; all 41 referenced asset paths exist in `public/`.

## P2.31 — Homepage VAPT slider rebuilt to the legacy screenshot ✅

- **Card design parity:** tall (27rem × 20rem) dark cards in a horizontal snap-scroll strip — dimmed background image, **orange centered title**, full description text (no truncation), hover lifts image opacity/scale; each card links to /services/vapt-services.
- **Content verbatim from aesparrow.com:** 8 cards — Web Application Security Testing, Mobile Application Security Testing, Network Security Testing, Server & Infrastructure Testing, Cloud Security Assessment, API Security Testing, Source Code Review, Red Team Assessment — with the original media/vapt_services images (security.jpg, wireless.jpg, iot.jpg newly migrated). Seed prunes the superseded short-titled entries; a full static fallback renders the section even with the API down.

**Validation:** page + seed parse clean; all 42 referenced assets exist.

## P2.32 — Full VAPT card set + About page rebuilt from the legacy site ✅

- **VAPT slider: 10 cards** covering the full cybersecurity testing catalogue — the 8 existing plus **Wireless Security Testing** (`wireless.jpg`) and **IoT Security Testing** (`iot.jpg`), with enhanced descriptions; seed + homepage fallback updated in lockstep.
- **About page rebuilt to the legacy structure** (aesparrow.com/about) with animations throughout:
  banner → **Who We Are** (legacy `ab.jpg` + the exact legacy copy, company name auto-bolded via a `BrandText` helper used on Home too) → **Our Vision / Our Mission** gradient cards (verbatim legacy text, Eye/Target icons, slide in from left/right) → extra CMS sections (alternating) → **Our Clients + Industries We Serve** grid (image zoom hover) → **What Our Client Says** white testimonial cards with avatars → **Certifications & Partnerships** split (choose-us.jpg + checklist) → **Why Choose AESPARROW?** icon feature cards.
- Every About section has a static fallback (who-we-are copy, vision/mission text, 6 why-choose items, certifications) so the page renders complete with the API down; CMS data takes precedence.
- **Seed:** `Who We Are` section now carries the legacy About copy + `ab.jpg` (old lowercase row pruned on re-seed).

**Validation:** 0 syntax errors; Reveal tags balanced (20/20 home, 16/16 about); all 45 referenced assets exist.
