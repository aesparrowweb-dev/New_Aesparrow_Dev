# Aesparrow Platform — Production Readiness Audit

**Auditor roles:** Senior Staff Engineer · Security Engineer · DevOps · Software Architect · SEO Consultant · Code Reviewer
**Date:** 7 July 2026
**Stack:** Next.js (App Router) · NestJS + Prisma · PostgreSQL 16 · Redis 7 · Docker · Nginx · pnpm monorepo

---

## 0. Method & honesty note (read this first)

This audit is grounded in **direct inspection of the source**, not the `CLAUDE.md` progress log. That distinction matters: the log repeatedly reports work as "all green," but its own validation note states that verification was limited to **schema-parse + TypeScript transpile** — the app has **never been `pnpm install`-ed, `prisma generate`-d, `nest build`/`next build`-t, migrated, or run end-to-end** in this environment (the Prisma engine host and Docker are blocked in the dev sandbox).

That single fact is the most important input to every score below. The architecture is genuinely strong and security-conscious **by design**; what's missing is **operational proof** — a green build, a real migration, passing tests, and one clean `docker compose up`. Until that exists, treat "production-ready" as *architecturally ready, operationally unproven.*

Assumptions made where information was unavailable are marked **[ASSUMPTION]**.

---

## 1. Scores

| Dimension | Score | One-line justification |
|---|---:|---|
| **Project Health** | **72 / 100** | Clean architecture, consistent patterns, good security posture — undercut by ~0% tests, no lockfile, no CI, unproven build. |
| **Security** | **78 / 100** | Strong controls (Argon2id, JWT rotation, RBAC, Helmet, strict CORS, validation, throttling, reCAPTCHA). Gaps: no HTTPS/HSTS live, no lockfile/scanning, permissive `next/image` host, secrets-in-`.env` only. |
| **Performance** | **74 / 100** | SSR/ISR, Redis cache, pagination, standalone build. Gaps: unverified DB indexes at scale, no CDN, no bundle budget, `bg-fixed` on mobile. |
| **SEO** | **88 / 100** | Excellent: JSON-LD, sitemap, robots with AI crawlers, llms.txt, per-page metadata, redirects. Gaps: unproven Core Web Vitals, no image `width/height` discipline in places. |
| **Maintainability** | **70 / 100** | DRY services, shared types, clear modules. Gaps: near-zero tests, a 100 KB `CLAUDE.md` as source of truth, some inline DTOs/services. |
| **Production Readiness** | **58 / 100** | Docker/compose/prod-override exist and are well thought out, but no CI, no TLS automation, no monitoring/alerting, no backups, no lockfile, untested build. |
| **Overall** | **70 / 100** | A high-quality codebase that is **not yet** production-proven. The gap is operational, not architectural. |

---

## 2. `/review` — architecture & code review

Severity: **Critical** (ship-blocker) · **High** · **Medium** · **Low**.

### 2.1 Architecture — *Good*
Clean layering on the backend (`controller → service → repository → Prisma`), global cross-cutting concerns (auth guard, permissions guard, validation pipe, exception filter, throttler), a shared `@aesparrow/types` contract package, and a config-validated boot (`env.validation.ts` refuses to start on weak secrets). Frontend uses Server Components + ISR with typed data libs and graceful fallbacks. This is a solid enterprise shape.

### 2.2 No test coverage — **Critical** (for "production-ready")
- **Finding:** 4 `.spec.ts` files across **253** source files (≈1.5% of files, effectively 0% behavioural coverage).
- **Why:** Every refactor and every "fail-soft" branch (Odoo/Meta/GA4/webhook, captcha, refresh-token rotation, RBAC wildcards) is unverified. Regressions ship silently.
- **Fix:** Add tests in priority order — (1) `PermissionsGuard` wildcard matrix, (2) auth login/refresh rotation + reuse-detection, (3) `CaptchaService` score logic, (4) `LeadsService.submit` incl. conversion fan-out mocked, (5) slug-collision helpers, (6) one e2e per public page via Playwright. Target 60% on `src/modules/**` before launch.

### 2.3 No dependency lockfile — **High**
- **Finding:** No `pnpm-lock.yaml` committed.
- **Why:** Builds are non-reproducible; `^`/`>=` ranges drift; the CI `--frozen-lockfile` step will fail; supply-chain risk (a legacy finding that persisted).
- **Fix:** `pnpm install` locally, commit `pnpm-lock.yaml`. Enable Dependabot/Renovate.

### 2.4 No CI/CD — **High** (fixed this pass)
- **Finding:** No `.github/` — nothing gates lint/type/test/build/scan.
- **Fix:** Added `.github/workflows/ci.yml` (lint → typecheck → prisma validate → test → build + a `pnpm audit` job). Wire branch protection to require it.

### 2.5 Naming & structure — *Good, minor drift*
- Feature-folder modules, kebab-case files, PascalCase classes — consistent.
- **Low:** A few modules define DTOs/services inline in the controller file (`newsletter.controller.ts` holds `NewsletterService`; some `dto.ts` bundles). Fine at this size; split when they grow.

### 2.6 Source-of-truth sprawl — **Medium**
- **Finding:** `CLAUDE.md` (~100 KB) is the de-facto architecture doc and contains overstated "done/green" claims.
- **Fix:** Demote it to a dev scratch log; the `docs/` set generated in this pass becomes the canonical documentation.

### 2.7 Component design (frontend) — *Good*
Reusable `ContentTable`, `EntityForm`, `Reveal`, shared header/footer, typed API clients. **Low:** repeated inline SVG/utility clusters could move into a small design-system layer later.

### 2.8 Accessibility — **Medium**
- **Finding:** Not audited with axe/Lighthouse. Risk areas: color contrast on dark theme, carousel/scroll-strip keyboard nav, `bg-fixed` parallax, icon-only buttons missing `aria-label` in places, form error association.
- **Fix:** Run axe-core + Lighthouse a11y; add `aria-label`s, ensure focus-visible rings, verify contrast ≥ 4.5:1, respect `prefers-reduced-motion` on `Reveal`.

---

## 3. `/debug` — bug & correctness hunt

| # | Severity | Issue | Detail & fix |
|---|---|---|---|
| B1 | **High** | **CSP blocked marketing + reCAPTCHA scripts** *(FIXED this pass)* | The nginx CSP `script-src 'self' …` did not whitelist `googletagmanager.com`, `google-analytics.com`, `connect.facebook.net`, `google.com/gstatic` (reCAPTCHA), nor `frame-src`. GTM/GA/Pixel/reCAPTCHA would silently fail to load in the container. Fixed the `$aesparrow_csp` map to allow the exact domains + `frame-src`, and added `base-uri`/`form-action`. |
| B2 | **High** | **Build never verified** | No evidence of a successful `nest build`/`next build`. Next.js **standalone** output in a monorepo emits the server under `.next/standalone/apps/frontend/server.js`; the prod compose runs `node apps/frontend/server.js`. **[ASSUMPTION]** the path may be wrong — verify with a real prod build and adjust the `command`. |
| B3 | **Medium** | **Edge middleware fetch on every cold path** | `middleware.ts` fetches `/redirects` and caches in-process (60 s TTL). On serverless/multi-instance this multiplies; if the API is down during the window, redirects silently no-op. Acceptable, but prefer building redirects into `next.config` for static ones and keep the dynamic table for the long tail. |
| B4 | **Medium** | **`next/image` allows `https://**`** | `remotePatterns` permits any HTTPS host → the image optimizer can be pointed at arbitrary hosts (mild SSRF/abuse + cache pollution). Restrict to your media/CDN domains. |
| B5 | **Low** | **Redis/CRM/mail failures are swallowed** | Correct for availability (fail-soft), but there's no metric/alert when they fail. Add counters so a silent Odoo/GA outage is visible. |
| B6 | **Low** | **No global request timeout on outbound `fetch`** | Odoo/Meta/GA/webhook calls use `fetch` with no `AbortController` timeout; a hung upstream ties up the event loop path until socket timeout. Add `AbortSignal.timeout(5000)`. |
| B7 | **Low** | **`enableImplicitConversion: false`** with query DTOs | Correct and safe, but every numeric query param must carry `@Type(() => Number)`. `PaginationQueryDto` does; audit any new query DTO to match or it arrives as a string. |

No infinite-render/infinite-loop/memory-leak patterns were found in the React code sampled (Server Components dominate; the few client components use effects with correct deps). `AnalyticsTracker` uses `usePathname` + a guarded effect — fine.

---

## 4. `/security` — OWASP-aligned report

### Strong (already in place)
- **AuthN:** Argon2id hashing; JWT access (15 m) + rotating, hashed refresh (14 d) with **reuse detection**; HttpOnly/SameSite cookies; refresh cookie path-scoped.
- **AuthZ:** Global `JwtAuthGuard` + `PermissionsGuard`; `(action, subject)` RBAC with wildcard resolution; `@Public()` opt-out.
- **Input:** Global `ValidationPipe` `whitelist + forbidNonWhitelisted + transform` (anti mass-assignment). Per-country phone validator. reCAPTCHA v3 on login + contact.
- **Headers:** Helmet (CSP/HSTS/frame-ancestors) on API; nginx security headers on the edge.
- **CORS:** Explicit allowlist + credentials (no `*`).
- **Rate limiting:** Global throttler + tight login/contact throttles.
- **Injection:** Prisma parameterises all queries (no raw SQL found) → SQLi surface minimal.
- **Audit:** `audit_logs` on mutations + login events.
- **Secrets:** Env-validated at boot; no in-source secrets found in the new code.

### Gaps / recommendations (priority order)

| Pri | OWASP | Finding | Fix |
|---|---|---|---|
| P0 | A05 | **No live HTTPS/TLS/HSTS** | The 443 server block + HSTS are commented out. Terminate TLS (Let's Encrypt via Caddy/Traefik or certbot sidecar); uncomment HSTS **only** once HTTPS is enforced. |
| P0 | A06 | **No lockfile / vulnerability scanning** | Commit `pnpm-lock.yaml`; enable the CI `pnpm audit` gate (added) + Dependabot; pin exact versions. |
| P1 | A02 | **Secrets in `.env` only** | Fine for a single host; for scale move to a secrets manager (Doppler/Vault/AWS SM). Ensure `.env` is git-ignored (it is) and rotate `JWT_*`, DB creds, API keys before launch. |
| P1 | API4 | **Rate-limit store is per-instance** | `@nestjs/throttler` default is in-memory → limits reset per instance behind a load balancer. Use the Redis throttler storage so limits are global. |
| P1 | A10 (SSRF) | **`next/image` open host + webhook egress** | Restrict `remotePatterns`; consider an allowlist for `WEBHOOK_URLS` egress in regulated environments. |
| P2 | A09 | **No centralized logging/alerting** | Add structured JSON logs (pino) → shipped to a store (Loki/CloudWatch/Datadog); alert on 5xx rate, auth failures, captcha rejects. |
| P2 | API8 | **File upload hardening** | Media upload has MIME allowlist + 10 MB cap (good). Add magic-byte sniffing (not just MIME), randomized names (present), and serve from a separate origin/CDN to neutralize stored-XSS via SVG. Block SVG or sanitize it. |
| P3 | A04 | **DB least privilege** | App should connect as a non-superuser role with only DML on its schema; migrations run as a separate privileged role. |

**Security verdict:** design is **above average** for a project this age. The remaining items are operational (TLS, scanning, log/alert) rather than code-level holes.

---

## 5. Performance audit

**Frontend**
- ✅ SSR/SSG/ISR, standalone output, `poweredByHeader:false`, code-split by route.
- ⚠️ **No bundle budget** — add `next build` size checks; audit `framer-motion` usage (it's imported widely via `Reveal`).
- ⚠️ **`bg-fixed` parallax** (Why-Choose/testimonials) janks on mobile Safari — gate behind `md:` or `prefers-reduced-motion`.
- ⚠️ **Images** — many `<img>` tags bypass `next/image` (no responsive `srcset`/lazy). Migrate hero/card images to `next/image` with explicit `width/height` to protect LCP/CLS.
- ⚠️ **No CDN** in front of the origin — put Cloudflare/CloudFront ahead of nginx; cache `/_next/static`, `/images`, `/media` at the edge.

**Backend**
- ✅ Redis read-through cache with prefix invalidation; pagination on lists; `prefetch` on nested service queries.
- ⚠️ **Indexes** — schema declares `@@index` on common `status + order/date` filters; **[ASSUMPTION]** these are untested under volume. Verify with `EXPLAIN ANALYZE` on the hot list queries once seeded.
- ⚠️ **N+1** — serializers building absolute media URLs per item are fine now; watch as content grows.
- ⚠️ **Compression** — enable gzip/brotli at nginx for API JSON (partly present for static).

**Measurable targets:** LCP < 2.5 s, CLS < 0.1, INP < 200 ms, TTFB < 200 ms cached; API p95 < 150 ms for cached list endpoints, < 400 ms uncached.

---

## 6. SEO audit — *strongest dimension*

✅ Present: per-route metadata, canonical, OpenGraph/Twitter, JSON-LD (Organization, WebSite+SearchAction, Service/OfferCatalog, Breadcrumb, FAQ, Article), dynamic `sitemap.xml`, `robots.txt` with AI-crawler policy, `/llms.txt` (AEO/GEO), Search Console/Bing/Meta verification hooks, admin-managed 301 redirects, GTM/GA4/Ads/Pixel + Consent Mode v2.

**Checklist to close:**
- [ ] Add `width/height` (or `next/image`) to all content images (CLS).
- [ ] Generate OG images per page (currently text-only OG on many routes).
- [ ] Verify one Rich Result per type in Google's test tool after launch.
- [ ] Add `hreflang` scaffolding if i18n is on the roadmap.
- [ ] Confirm `sitemap.xml` `lastmod` reflects real content dates.
- [ ] Lighthouse SEO ≥ 95 on Home/Service/Blog/Industry.

---

## 7. Production readiness checklist

| Item | Status | Note |
|---|---|---|
| Env config validated at boot | ✅ | `env.validation.ts` fails closed |
| Docker images (multi-stage dev/prod) | ✅ | verify prod frontend `server.js` path (B2) |
| docker-compose + prod override | ✅ | secure cookies, no seed, migrate-deploy in prod |
| Reverse proxy (nginx) | ✅ | headers + caching + gzip |
| HTTPS / TLS / HSTS | ❌ | commented template only — **blocker** |
| Health checks | ✅ | `/api/v1/health` + compose healthchecks |
| Error pages | ✅ | route/global/admin error boundaries + 404 |
| Logging | ⚠️ | Nest logger only; no aggregation |
| Monitoring / alerting | ❌ | none |
| Backups (Postgres) | ❌ | not configured — **blocker** |
| Rollback strategy | ⚠️ | image tags exist; no documented procedure (see RELEASE_CHECKLIST) |
| CI/CD | ✅* | added this pass; needs lockfile to run |
| Lockfile | ❌ | commit `pnpm-lock.yaml` |
| Tests | ❌ | ~0% |
| Secrets management | ⚠️ | `.env` only |

**Production Readiness: 58/100** — gated by TLS, backups, tests, lockfile, monitoring.

---

## 8. Prioritized action plan

### Critical (do before any public launch)
1. **Prove the build:** `pnpm install` → commit `pnpm-lock.yaml` → `prisma generate` → `prisma migrate deploy` → `pnpm build` → `docker compose -f docker-compose.yml -f docker-compose.prod.yml up`. Fix whatever surfaces (start with B2 frontend path).
2. **TLS/HTTPS + HSTS** in front of nginx.
3. **Postgres backups** (automated `pg_dump`/PITR) + a tested restore.
4. **Seed/rotate real secrets**; confirm `.env` never committed.
5. **Smoke test** every public page + admin login + a lead submission end-to-end.

### High
6. Baseline tests (guard/auth/captcha/leads) + wire CI branch protection.
7. Redis-backed throttler storage.
8. Restrict `next/image` hosts; add outbound `fetch` timeouts (B6).
9. Structured logging + basic alerting (5xx, auth failures).

### Medium
10. Migrate content images to `next/image`; add bundle budget; gate `bg-fixed` on desktop.
11. `EXPLAIN ANALYZE` the hot queries; confirm indexes.
12. CDN in front of the origin.
13. Accessibility pass (axe + Lighthouse).

### Low
14. Split inline DTOs/services as modules grow.
15. Add OG images; demote `CLAUDE.md` to a scratch log.

---

## 9. Scaling roadmap

```mermaid
flowchart LR
  subgraph U10K["≤ 10K users"]
    A1["Single VM / small VPS"] --> A2["nginx + 1 API + 1 web"]
    A2 --> A3["Postgres (managed) + Redis"]
    A3 --> A4["CDN for static/media"]
  end
  subgraph U100K["≤ 100K users"]
    B1["Load balancer"] --> B2["2–4 API replicas (stateless)"]
    B2 --> B3["Redis: cache + throttler + queue"]
    B3 --> B4["Postgres primary + read replica"]
    B4 --> B5["Object storage (S3) for media"]
  end
  subgraph U1M["≤ 1M users"]
    C1["Autoscaling (K8s/ECS)"] --> C2["API HPA + web at edge"]
    C2 --> C3["PgBouncer + partitioning / sharding hot tables"]
    C3 --> C4["Async workers (BullMQ) for CRM/ads/email"]
    C4 --> C5["Full observability + multi-AZ + read replicas"]
  end
  U10K --> U100K --> U1M
```

- **10K:** current architecture suffices. Add a CDN, managed Postgres+Redis, backups, TLS, and one API/web replica each. Move throttler to Redis.
- **100K:** go stateless & horizontal — 2–4 API replicas behind an LB, a Postgres read replica for read-heavy public pages, media to S3+CDN, move CRM/ads/email fan-out to a **BullMQ** queue (today it's inline fire-and-forget — fine now, a bottleneck later).
- **1M:** autoscaling on K8s/ECS, PgBouncer connection pooling, partition the hot tables (`leads`, `page_views`, `audit_logs`), workers for all side effects, aggressive edge caching/ISR, multi-AZ, and full tracing (OpenTelemetry).

---

## 10. Generated documentation

| File | Purpose |
|---|---|
| `docs/PRODUCTION_AUDIT.md` | This audit — findings, scores, action plan, scaling. |
| `README.md` | Overview, setup, env, Docker, deploy, troubleshooting. |
| `docs/ARCHITECTURE.md` | System/FE/BE/DB architecture + flows (Mermaid). |
| `docs/SECURITY.md` | Security controls, OWASP mapping, hardening checklist. |
| `docs/API_DOCUMENTATION.md` | Endpoints, auth, request/response, errors, examples. |
| `docs/DATABASE.md` | Tables, relationships, indexes, ER diagram, migrations. |
| `docs/DEVELOPER_GUIDE.md` | Onboarding, standards, "how to add X", debugging. |
| `docs/ADMIN_GUIDE.md` | User/role/settings management, deploy, backup/restore. |
| `docs/SEO_GUIDE.md` | URL/metadata/structured-data strategy, technical SEO. |
| `docs/MARKETING_GUIDE.md` | Personas, funnel, analytics events, UTM, campaigns. |
| `docs/marketing-and-integrations.md` | Tracking/CRM/ads/Odoo setup (existing). |
| `CHANGELOG.md` | Versioned change history. |
| `docs/RELEASE_CHECKLIST.md` | Pre/post-deploy verification + rollback. |

---

*End of audit. The codebase is well-architected and security-minded; the path to production is operational — prove the build, add TLS + backups + a test/CI safety net, then launch.*
