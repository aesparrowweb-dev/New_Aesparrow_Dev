# Architecture

Aesparrow is a **pnpm-workspace monorepo**: a Next.js frontend and a NestJS API, backed by PostgreSQL and Redis, fronted by Nginx, all orchestrated with Docker Compose.

```
/
├─ apps/
│  ├─ frontend/   # Next.js (App Router) — public site + admin portal
│  └─ backend/    # NestJS + Prisma — REST API, RBAC, integrations
├─ packages/
│  ├─ types/      # @aesparrow/types — shared RBAC + content enums/contracts
│  └─ config/     # shared tsconfig base
├─ docker/        # nginx conf + infra compose
├─ docs/          # documentation (this folder)
├─ docker-compose.yml / docker-compose.prod.yml
└─ pnpm-workspace.yaml
```

## 1. High-level architecture

```mermaid
flowchart TB
  User(["Browser / Crawler / AI bot"])
  CDN["CDN (recommended)"]
  NGINX["Nginx<br/>reverse proxy · security headers · gzip · caching"]
  FE["Next.js<br/>SSR/ISR · public site · admin SPA"]
  BE["NestJS API<br/>/api/v1 · RBAC · validation · throttling"]
  PG[("PostgreSQL 16")]
  REDIS[("Redis 7<br/>cache · throttle · sessions")]
  MEDIA["Media volume / S3"]

  User --> CDN --> NGINX
  NGINX -->|"/"| FE
  NGINX -->|"/api"| BE
  NGINX -->|"/media"| MEDIA
  FE -->|"server components fetch"| BE
  BE --> PG
  BE --> REDIS
  BE --> MEDIA

  subgraph External["Outbound integrations (fail-soft)"]
    ODOO["Odoo CRM/ERP"]
    META["Meta Conversions API"]
    GA4["GA4 Measurement Protocol"]
    HOOKS["Webhooks (Zapier/Make)"]
    MAIL["SMTP"]
  end
  BE -.-> ODOO & META & GA4 & HOOKS & MAIL
```

## 2. Frontend architecture

- **App Router** with Server Components as the default; client components only where interactivity is required (`'use client'`).
- **Rendering:** SSG/ISR for content pages (`revalidate`), dynamic metadata from stored `meta_*` fields, JSON-LD per page.
- **Data:** typed `fetch` libs (`lib/*.ts`) with graceful fallbacks (static catalogues) so pages render even if the API is down; `TanStack Query` + Axios for the admin SPA.
- **Admin portal** (`/app/admin/*`): auth context, refresh-on-401 interceptor, protected layout, reusable `ContentTable` + `EntityForm`, `noindex`.
- **Marketing/SEO layer:** `MarketingScripts` (GTM/GA4/Ads/Pixel + Consent Mode v2), `ConsentBanner`, `lib/seo/*` JSON-LD builders, `sitemap.ts`, `robots.ts`, `llms.txt`, `middleware.ts` (admin-managed redirects).

```mermaid
flowchart LR
  RootLayout["RootLayout<br/>metadata · JSON-LD · MarketingScripts · ConsentBanner"]
  RootLayout --> Public["Public routes<br/>Server Components + ISR"]
  RootLayout --> Admin["/admin<br/>Client SPA (Providers → AdminFrame)"]
  Public --> DataLib["lib/*.ts typed fetch (+ fallbacks)"]
  Admin --> AdminApi["lib/admin/api.ts (Axios + refresh interceptor)"]
  DataLib --> API["NestJS /api/v1"]
  AdminApi --> API
```

## 3. Backend architecture

Layered, with global providers for cross-cutting concerns.

```mermaid
flowchart TB
  REQ["HTTP request"] --> THROTTLE["ThrottlerGuard"]
  THROTTLE --> AUTH["JwtAuthGuard (@Public opt-out)"]
  AUTH --> PERM["PermissionsGuard (@RequirePermissions)"]
  PERM --> PIPE["ValidationPipe (whitelist + transform)"]
  PIPE --> CTRL["Controller"]
  CTRL --> SVC["Service (business logic)"]
  SVC --> REPO["Repository / Prisma delegate"]
  REPO --> DB[("PostgreSQL")]
  SVC --> CACHE[("Redis")]
  SVC --> AUDIT["AuditService → audit_logs"]
  CTRL -->|errors| FILTER["AllExceptionsFilter (envelope)"]
```

- **Modules:** one per domain (auth, blog, services, industries, leads, media, redirects, integrations, …). Content modules follow `controller → service → repository → Prisma`; flat content reuses `SimpleContentService<T>`.
- **Global:** `IntegrationsModule` (`@Global`) exposes `ConversionService`; guards + pipe + filter registered app-wide.
- **Config:** `env.validation.ts` (Zod) validates all env at boot and refuses to start on weak secrets.

## 4. Database architecture

PostgreSQL via Prisma (39 models). Auth/RBAC (`User`, `Role`, `Permission`, join tables, `RefreshToken`, `AuditLog`), content (Blog, Service/SubService, Industry/IndustryPage, CaseStudy, News, Job/JobApplication, Testimonial, Client, Certification, FAQ, TeamMember, home/about blocks, banners, offerings), and platform (`Lead`, `NewsletterSubscriber`, `SiteSetting`, `Menu/MenuItem`, `MediaAsset`, `PageView`, `AnalyticsEvent`, `Redirect`). Every CMS entity carries a `ContentStatus` (DRAFT/PUBLISHED/ARCHIVED) lifecycle. See `DATABASE.md` for the ER diagram.

## 5. Authentication flow

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as API (AuthService)
  participant DB as Postgres
  B->>A: POST /auth/login {email, password, captchaToken}
  A->>A: reCAPTCHA v3 verify (score/action)
  A->>DB: find user, Argon2id verify
  A->>A: issue access JWT (15m) + refresh (14d, hashed)
  A-->>B: Set-Cookie access_token, refresh_token (HttpOnly)
  Note over B,A: access token also in body for the SPA
  B->>A: request with cookie
  A->>A: JwtAuthGuard verifies access token (no DB hit)
  B->>A: POST /auth/refresh (on 401)
  A->>DB: validate + rotate refresh token (reuse ⇒ revoke family)
  A-->>B: new cookies
```

## 6. Authorization flow

Access tokens carry `roles` + `permissions`. `PermissionsGuard` resolves `@RequirePermissions(action, subject)` against wildcards: `manage:all` (super admin) → `manage:<subject>` → `<action>:all` → exact `<action>:<subject>`. Adding an admin module = add a subject + a seed grant; no guard changes.

## 7. Request lifecycle

Browser → CDN → Nginx → (`/` Next.js SSR/ISR | `/api` NestJS). API requests pass Throttler → JwtAuthGuard → PermissionsGuard → ValidationPipe → Controller → Service → Repository → Postgres, with Redis read-through caching and Redis-backed throttling (recommended), audit logging on mutations, and a uniform error envelope from `AllExceptionsFilter`.

## 8. Deployment architecture

```mermaid
flowchart TB
  subgraph Host["Docker host (compose)"]
    NGINX["nginx :80/:443"]
    FE["frontend (Next standalone)"]
    BE["backend (Nest dist)"]
    PG[("postgres :5432")]
    RED[("redis :6379")]
  end
  Internet --> NGINX --> FE
  NGINX --> BE
  BE --> PG
  BE --> RED
```

- **Dev:** `docker compose up --build` — bind-mounts, hot reload, `prisma db push` + seed, Mailpit + MinIO tooling.
- **Prod:** `docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d` — prod image targets, `migrate deploy`, no seed, `COOKIE_SECURE=true`, DB/cache ports unpublished, tooling disabled.
- **Recommended:** TLS termination (Caddy/Traefik/certbot), CDN in front, managed Postgres/Redis, object storage for media.

See `PRODUCTION_AUDIT.md` §9 for the 10K/100K/1M scaling path and `RELEASE_CHECKLIST.md` for deploy/rollback.
