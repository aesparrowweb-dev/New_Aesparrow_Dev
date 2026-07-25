# Aesparrow Platform

Enterprise web platform for Aesparrow Consulting — a **pnpm monorepo** with a **Next.js (App Router)** frontend and a **NestJS + Prisma + PostgreSQL** backend, containerised with Docker and fronted by Nginx.

> **Status:** architecturally complete and security-minded, but not yet production-*proven* — see [`docs/PRODUCTION_AUDIT.md`](./docs/PRODUCTION_AUDIT.md) for the honest readiness assessment, scores, and the action plan to launch.

## Features

- CMS-driven marketing site (services + sub-services, industries, case studies, blog, news, careers) with SSR/ISR and per-page SEO.
- Full **admin portal** — RBAC, Add/Edit for every content type, media library, menus, settings, users/roles, audit log.
- **Auth & security** — Argon2id, JWT + rotating refresh tokens, guards, validation, throttling, reCAPTCHA v3.
- **Growth layer** — GTM/GA4/Google Ads/Meta Pixel (+ Consent Mode v2), server-side conversions (Meta CAPI, GA4 MP), Odoo CRM/ERP seam, webhooks, SEO/AEO/GEO (JSON-LD, sitemap, robots, `llms.txt`), admin-managed redirects.

## Tech stack

Next.js · React · TypeScript · Tailwind · NestJS · Prisma · PostgreSQL 16 · Redis 7 · Docker · Nginx · pnpm workspaces.

## Architecture

See [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) (with Mermaid diagrams). In short: Browser → CDN → Nginx → (Next.js for `/`, NestJS `/api/v1`) → PostgreSQL + Redis, with fail-soft outbound integrations.

## Folder structure

```
apps/frontend   # Next.js — public site + admin portal
apps/backend    # NestJS + Prisma — REST API, RBAC, integrations
packages/types  # @aesparrow/types — shared RBAC + content contracts
docker/         # nginx config + infra compose
docs/           # documentation (audit, architecture, guides)
```

## Quick start (Docker — recommended)

```bash
cp .env.example .env          # set JWT secrets + super-admin creds
pnpm install                  # generates & commits pnpm-lock.yaml (do this first)
docker compose up --build
```

| URL | What |
|---|---|
| http://localhost | Website (via Nginx) |
| http://localhost/api/v1/health | API health |
| http://localhost/api/docs | Swagger (dev only) |
| http://localhost:8025 | Mailpit (email testing) |
| http://localhost:9001 | MinIO console |

The backend generates the Prisma client, applies the schema, and seeds roles + the super admin on first start.

## Run on host (alternative)

```bash
pnpm install
pnpm docker:infra                                   # Postgres + Redis only
pnpm --filter @aesparrow/backend prisma:migrate && pnpm db:seed
pnpm dev
```

## Environment variables

Copy `.env.example` → `.env`. Key groups: `DATABASE_URL`, `REDIS_URL`, `JWT_*`, `CORS_ORIGINS`, `SUPERADMIN_*`, SMTP, marketing/CRM (`ODOO_*`, `META_*`, `GA4_*`, `WEBHOOK_URLS`), reCAPTCHA (`RECAPTCHA_SECRET_KEY`, `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`), and site verification. Backend env is Zod-validated at boot — the API refuses to start on weak/missing config.

## Scripts

| Command | Action |
|---|---|
| `pnpm dev` | All apps in watch mode |
| `pnpm build` / `typecheck` / `lint` / `test` | Build / type-check / lint / test all packages |
| `pnpm db:migrate` / `db:seed` | Prisma migrate / seed |
| `pnpm docker:up` / `docker:down` / `docker:prod` | Local / prod compose |

## Deployment

Production stack: `docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d` (prod image targets, `migrate deploy`, secure cookies, no seed). Add TLS termination, a CDN, backups, and monitoring before launch — see [`docs/RELEASE_CHECKLIST.md`](./docs/RELEASE_CHECKLIST.md).

## Testing

`pnpm test` (Jest). E2E via Playwright against `docker compose up` is recommended (see `docs/DEVELOPER_GUIDE.md`). Coverage is currently low — expanding it is a launch-blocking item in the audit.

## Troubleshooting

- Logs: `docker compose logs -f [backend|frontend|nginx]`.
- API down / 502: check the backend built to `dist/main.js` and Postgres is healthy.
- Blocked scripts: add the domain to the Nginx `$aesparrow_csp` map.
- Auth loops: inspect cookies + `/api/v1/auth/refresh`.

## Documentation

`docs/` — `PRODUCTION_AUDIT.md`, `ARCHITECTURE.md`, `SECURITY.md`, `API_DOCUMENTATION.md`, `DATABASE.md`, `DEVELOPER_GUIDE.md`, `ADMIN_GUIDE.md`, `SEO_GUIDE.md`, `MARKETING_GUIDE.md`, `marketing-and-integrations.md`; plus `CHANGELOG.md` and `docs/RELEASE_CHECKLIST.md`.

## Contributing

Branch from `develop` (`feat/…`, `fix/…`), Conventional Commits, PRs must pass CI (lint + typecheck + prisma validate + test + build + audit) and review. See `docs/DEVELOPER_GUIDE.md`.
