# What's in this folder

This folder (`New Aesparrow Code`) is the **complete new rebuild** — the only code that matters going forward. It contains **no legacy code** (the old Angular 16 site and Django API are not here). Everything below is new/updated code, configuration, data, or documentation.

## Top-level map

```
New Aesparrow Code/
├─ apps/
│  ├─ frontend/          # Next.js (App Router) — public website + admin portal   [YOUR CODE]
│  │  ├─ src/app/        #   pages & routes (public + /admin)
│  │  ├─ src/components/ #   shared, admin, and marketing components
│  │  ├─ src/lib/        #   API clients, SEO, marketing, validation helpers
│  │  └─ public/         #   images, videos, favicons (migrated brand assets)
│  └─ backend/           # NestJS + Prisma — REST API, RBAC, integrations         [YOUR CODE]
│     ├─ src/modules/    #   one folder per feature (auth, blog, services, leads…)
│     ├─ src/common/     #   guards, pipes, filters, validators, decorators
│     └─ prisma/         #   database schema + seed (+ migrated content data)
├─ packages/
│  ├─ types/             # @aesparrow/types — shared RBAC + content contracts     [YOUR CODE]
│  └─ config/            # shared TypeScript base config
├─ docker/               # nginx config + infra compose files
├─ docs/                 # ALL documentation (see index below)
├─ .github/workflows/    # CI pipeline (lint · typecheck · build · audit)
├─ docker-compose.yml    # local dev stack
├─ docker-compose.prod.yml # production overrides
├─ .env.example          # copy to .env and fill in your keys
├─ package.json          # workspace scripts
├─ README.md             # start here
├─ CHANGELOG.md          # what changed
└─ CLAUDE.md             # internal dev log (historical — superseded by docs/)
```

## Documentation index (`docs/`)

| File | Read it for |
|---|---|
| `PROJECT_STRUCTURE.md` | This file — understanding the folder. |
| `PRODUCTION_AUDIT.md` | Health/security/perf/SEO scores, findings, action plan, scaling. |
| `ARCHITECTURE.md` | How the system fits together (with diagrams). |
| `SECURITY.md` | Security controls + hardening checklist. |
| `API_DOCUMENTATION.md` | API endpoints, auth, examples. |
| `DATABASE.md` | Tables, relationships, indexes, ER diagram, migrations. |
| `DEVELOPER_GUIDE.md` | Onboarding, standards, how to add pages/APIs/tables. |
| `ADMIN_GUIDE.md` | Running the admin: users, content, settings, backups. |
| `SEO_GUIDE.md` | SEO strategy + technical checklist. |
| `MARKETING_GUIDE.md` | Personas, funnel, analytics events, campaigns. |
| `marketing-and-integrations.md` | Tracking / CRM / ads / Odoo setup. |
| `RELEASE_CHECKLIST.md` | Pre/post-deploy verification + rollback. |
| `url-content-map.md` | Legacy → new URL mapping. |

## Generated vs. source (important)

Some folders are **auto-generated** and are **not part of the code** — they're recreated whenever you install or build, and they are already listed in `.gitignore` (so they never travel with the project in Git):

| Item | What it is | Safe to delete? |
|---|---|---|
| `**/node_modules/` | Downloaded dependencies | Yes — `pnpm install` recreates it |
| `apps/*/dist/`, `packages/*/dist/` | Compiled output | Yes — `pnpm build` recreates it |
| `apps/frontend/.next/` | Next.js build cache | Yes — recreated on build |
| `.DS_Store`, `*.bak` | macOS / editor junk | Yes — harmless |

To produce a **pristine source-only copy** (no build junk), run from inside this folder:

```bash
find . -name node_modules -type d -prune -exec rm -rf {} +
find . -name .next -type d -prune -exec rm -rf {} +
find . -name dist -type d -prune -exec rm -rf {} +
find . -name .DS_Store -delete
rm -f apps/backend/Dockerfile.bak
```

Then `pnpm install` + `docker compose up --build` regenerates everything needed to run.

## How to run

See `README.md` → Quick start. In short: `cp .env.example .env`, `pnpm install`, `docker compose up --build`, then open http://localhost.
