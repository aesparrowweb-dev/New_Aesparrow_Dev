# Developer Guide

Get productive on the Aesparrow platform quickly.

## 1. Setup

```bash
git clone <repo> && cd "New Aesparrow Code"
cp .env.example .env          # fill secrets (JWT_*, SUPERADMIN_*, etc.)
pnpm install                  # commits pnpm-lock.yaml — do this first
pnpm docker:up                # postgres + redis + api + web + nginx
# → site http://localhost · API http://localhost/api/v1 · Swagger /api/docs
```

Without Docker: `pnpm docker:infra` (Postgres+Redis only), then `pnpm --filter @aesparrow/backend dev` and `pnpm --filter @aesparrow/frontend dev`.

## 2. Folder structure

```
apps/frontend/src/
  app/                # App Router pages (public + /admin)
  components/         # shared + admin + marketing components
  lib/                # typed API clients, seo/, marketing/, fallbacks
apps/backend/src/
  modules/<domain>/   # controller · service · repository · dto
  common/             # guards, decorators, pipes, filters, dto, security, validation
  config/             # env validation
  prisma/             # schema + seed
packages/types/       # shared RBAC + content enums (@aesparrow/types)
```

## 3. Coding standards

- **TypeScript strict** both ends; validate at boundaries (Zod on FE, class-validator on BE).
- **API contract:** explicit DTO field lists — never `fields: '__all__'`; paginated lists; consistent error envelope.
- **Backend layering:** `controller → service → repository → Prisma`. Services never call Prisma for cross-cutting concerns directly; use the repository.
- **Security by default:** new admin routes get `@RequirePermissions`; public routes get `@Public()` explicitly.
- **Naming:** kebab-case files, PascalCase classes/components, camelCase vars, SCREAMING_SNAKE env.
- **Formatting/lint:** `pnpm format`, `pnpm lint`, `pnpm typecheck` before every PR (CI enforces).

## 4. Git workflow

- Branch from `develop`: `feat/<scope>`, `fix/<scope>`, `chore/<scope>`.
- Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`).
- PR must be green in CI (lint + typecheck + prisma validate + test + build + audit) and reviewed. Squash-merge.
- `main` = production; tag releases `vX.Y.Z`.

## 5. How to add a new **page** (frontend)

1. Create `app/<route>/page.tsx` as a Server Component; export `metadata` (or `generateMetadata`) with canonical + OG.
2. Fetch via a `lib/*.ts` helper with a fallback; add JSON-LD from `lib/seo/jsonld.ts`.
3. Add the route to `sitemap.ts`; link it from nav/menus.

## 6. How to add a new **API** (backend)

1. `nest g module/controller/service` under `modules/<domain>` (or copy an existing module).
2. Define DTOs with `class-validator`; add `@RequirePermissions({ action, subject })`.
3. Implement `service` + repository; add Redis caching + `AuditService` on mutations.
4. Register the module in `app.module.ts`. Annotate with Swagger decorators.

## 7. How to add a **database table**

See `DATABASE.md` §6: edit `schema.prisma` → `prisma migrate dev --name ...` → commit migration → expose via a module → add admin screen (+ public page/sitemap if applicable).

## 8. Testing

- Unit: `pnpm test` (Jest). Co-locate `*.spec.ts`. Prioritise guards, auth, captcha, leads, slug helpers.
- E2E (recommended): Playwright against `docker compose up` for the public pages + admin login + a lead submit.

## 9. Common pitfalls

- **Query DTOs:** with `enableImplicitConversion:false`, numeric query params need `@Type(() => Number)` or they arrive as strings.
- **Whitelist 400s:** sending a field not in the DTO is rejected — keep the frontend payload in sync with the DTO.
- **Prisma in prod:** never `db push`; use `migrate deploy`.
- **CSP:** any new third-party script must be added to the Nginx `$aesparrow_csp` map or it will be blocked.
- **Next standalone path:** verify the prod `command` matches the emitted `server.js` location after a real build.

## 10. Debugging tips

- `docker compose logs -f backend` / `... frontend` / `... nginx`.
- API health: `GET /api/v1/health`. Swagger: `/api/docs`.
- Redis/CRM/mail failures are fail-soft — check logs for `(non-fatal)` warnings.
- Auth loop: inspect cookies + `/auth/refresh` in the network tab.

## 11. Release process

Follow `RELEASE_CHECKLIST.md`: bump version, update `CHANGELOG.md`, migrate, backup, deploy prod compose, smoke test, monitor, rollback plan ready.
