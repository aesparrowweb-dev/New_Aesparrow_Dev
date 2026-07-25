# Changelog

All notable changes to this project. Format based on [Keep a Changelog](https://keepachangelog.com/); versioning is [SemVer](https://semver.org/).

## [Unreleased]

### Added
- **Production audit + documentation set** — `docs/PRODUCTION_AUDIT.md`, `ARCHITECTURE.md`, `SECURITY.md`, `API_DOCUMENTATION.md`, `DATABASE.md`, `DEVELOPER_GUIDE.md`, `ADMIN_GUIDE.md`, `SEO_GUIDE.md`, `MARKETING_GUIDE.md`, `RELEASE_CHECKLIST.md`, this changelog.
- **CI pipeline** (`.github/workflows/ci.yml`): lint → typecheck → prisma validate → test → build + dependency audit.
- **reCAPTCHA v3** on login + contact form (frontend token helper + backend score/action verification).
- **Per-country phone validation** — numeric-only input capped to country length (e.g. `+91` ⇒ 10 digits) on the frontend, enforced again on the backend DTO (`IsPhoneForCountry`).
- **Marketing & growth layer** — GTM/GA4/Google Ads/Meta Pixel injection with Consent Mode v2 + cookie banner; server-side conversions (Meta CAPI, GA4 MP); Odoo CRM/ERP seam; outbound webhooks; `ConversionService` wired into leads + newsletter.
- **SEO/AEO/GEO** — JSON-LD builders (Organization, WebSite, Service, Breadcrumb, FAQ, Article), AI-crawler `robots.txt`, `/llms.txt`, verification meta, admin-managed **Redirects** + edge middleware.
- **Admin Add/Edit** across all content screens (config-driven `EntityForm` with image upload + JSON fields); new admin screens (Marketing, Integrations, Redirects, Clients, Home Services, Achievements, About Sections, Why Choose).
- **UI** — redesigned "Our Services" mega-menu; animated Industries page; homepage "Why Choose" background + animation, redesigned client-logo strip, rebalanced About section.

### Fixed
- **CSP** now allows GTM/GA/Meta Pixel/reCAPTCHA (`docker/nginx` `$aesparrow_csp`) — these scripts were previously blocked in the container. Added `base-uri`/`form-action` hardening.
- **Circular DI** in `SimpleContentService` modules (injection tokens moved out of module files).
- **Backend boot** — `tsconfig.build.json` so Nest emits `dist/main.js` (was emitting a nested path → 502).

### Notes / known gaps (see PRODUCTION_AUDIT.md)
- No committed `pnpm-lock.yaml` yet; build/migration/e2e not yet verified on a real host; TLS/backups/monitoring not configured; test coverage ~0%.

## [1.0.0] — Phase 2 rebuild baseline
- Full rebuild: Next.js (App Router) frontend + NestJS/Prisma/PostgreSQL backend, Docker, RBAC/auth, CMS for all content areas, admin portal, analytics/SEO monitoring.
