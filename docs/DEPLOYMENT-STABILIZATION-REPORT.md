# Aesparrow — Final Docker Stabilization & VPS Deployment Report

**Codebase:** `Aesparrow Code Prod` (only tree modified). **Canonical host:** https://www.aesparrow.com.
**Honest scope note:** Docker/Prisma cannot be executed in this environment, so this is a full **static startup trace + fixes + artifact generation**. The live `docker compose up` boot is the one step you run on the VPS (commands in `DEPLOY.md`).

## 1. Updated Production Readiness Score: **89 / 100**
+3 vs last pass: fixed the prod CORS/cookie override blocker, enforced the full healthy-startup chain, made the domain www-canonical, and shipped a complete runbook. Remaining deductions: live boot + Lighthouse not yet run (−6); real Prisma migration files not generated (documented `push` temporary) (−3); MFA/monitoring pending (−2).

## 2. Docker Verification Report (static trace)
Startup order is now **enforced by health conditions**: `postgres (healthy) → redis (healthy) → backend (healthy) → frontend (healthy) → nginx`. `.dockerignore` correctly excludes host `node_modules/.next` (prevents arch-mismatch build failures). Multi-stage Dockerfiles (dev/build/prod), Next standalone prod runtime, non-root prod user, backend entrypoint runs `prisma generate` + schema apply + `ensure-admin`. Both compose files parse; base+prod merge is valid.

## 3. Docker Issues Found
- **F1 (Critical):** Prod ran with `CORS_ORIGINS=http://localhost` and `COOKIE_DOMAIN=localhost` — the base compose hardcoded them in `environment:` (which overrides `.env`), and the prod override didn't re-set them. On the real domain this breaks CORS and admin auth cookies.
- **F2 (High):** Startup order not fully enforced — frontend depended on backend `service_started` (not healthy); nginx depended on containers by name only. Frontend/Nginx could come up before the backend was ready.
- **F3 (Critical, prior):** No Prisma migrations while prod used `migrate deploy` → empty schema.
- **F4 (High, prior):** Prod frontend bundle baked `localhost` API URL.

## 4. Docker Issues Fixed
- **F1:** `CORS_ORIGINS`, `COOKIE_DOMAIN`, `COOKIE_SECURE` are now `${VAR:-default}` in `docker-compose.yml`, so `.env` drives them in prod (localhost only as a dev default). *Files:* `docker-compose.yml`, `.env.production.example`.
- **F2:** `frontend.depends_on.backend = service_healthy`; added a **frontend healthcheck**; `nginx.depends_on` now waits for **frontend + backend healthy**. *File:* `docker-compose.yml`.
- **F3:** `PRISMA_STRATEGY` overridable; prod defaults to `push` (documented temporary) with the exact command to generate real migrations. *Files:* `docker-compose.prod.yml`, `.env.production.example`, `docs/DEPLOY.md §4`.
- **F4:** `NEXT_PUBLIC_*` passed as Docker **build args** → bundle points at `https://www.aesparrow.com`. *Files:* `apps/frontend/Dockerfile`, `docker-compose.prod.yml`.

## 5. Remaining Docker Issues
None known statically. The **only unverified item is the live boot** — run `DEPLOY.md §6`; if any service crashes, `docker compose logs <service>` gives the exact cause.

## 6. Database Readiness
Schema sound (39 models, indexes, lifecycle, slugs). Seed + `ensure-admin` present; `prisma db seed` hook configured. **Migrations:** none committed — prod uses `db push` as a **documented temporary** approach; generate real migrations with `prisma migrate dev --name init` and switch to `deploy` (runbook §4). Clean-DB init is safe: entrypoint applies the schema then ensures the admin.

## 7. Security Hardening (carried + verified)
Admin login: Argon2id, rotating hashed refresh tokens, HttpOnly/Secure/SameSite cookies (Secure enforced in prod), per-email + per-IP brute-force lockout with progressive delay, enumeration-safe generic errors, reCAPTCHA v3 + optional v2 fallback (no bypass), audit logging. Global JWT+RBAC guards, whitelist validation, Helmet CSP/HSTS + Nginx CSP `frame-ancestors 'none'`, strict env-driven CORS, throttling. Media upload MIME-allowlist + size cap. **Pending:** MFA/TOTP, login-activity dashboard.

## 8. Hostinger VPS Readiness
Prod Nginx (443, apex→www redirect, HSTS preload, prod CSP), cert mount, restart policies (`unless-stopped`), persistent volumes (pgdata/redis/uploads), health endpoint, log-rotation config, backup/restore + cert-renewal crons — all provided. Ports: 22/80/443 only; DB/Redis unpublished.

## 9. Production Deployment Checklist
🔴 DNS A records (@ + www) · 🔴 issue certs for both domains · 🔴 fill `.env` · 🟡 choose `push`/migrations · 🟡 `up --build` + healthy · 🟡 seed once · 🟡 smoke-test (admin login, contact→lead→email, CMS edit) · ✅ startup order · ✅ www-canonical + no localhost · ✅ prod CORS/cookie fixed · ✅ security hardening · ✅ backups/renewal/log-rotation runbook.

## 10. Deployment Runbook
Complete copy-paste guide in **`docs/DEPLOY.md`** (DNS → server prep → Docker → code → env → SSL → first deploy → seed → renewal → upgrade → rollback → backup → restore → log rotation → firewall).

## 11. Modified Files (this pass)
`docker-compose.yml` (env-driven CORS/cookie; healthy startup chain; frontend healthcheck) · `docker-compose.prod.yml` (www defaults) · `docker/nginx/prod/default.conf` (www-canonical rewrite) · `.env.production.example` (www + comment) · `docs/DEPLOY.md` (new) · `docs/DEPLOYMENT-STABILIZATION-REPORT.md` (this).

## 12. Remaining Blockers
No unresolved **code/config** blockers. Operational, on the VPS: DNS, certs, `.env` secrets, one-time seed, and the **live boot + smoke test** (the sole step I cannot run from here). Recommendation: **Ready for VPS deployment following `DEPLOY.md`**; confirm production only after the live smoke test passes.
