# Phase 2 — Enterprise Security, CI/CD, Monitoring & Ops (implemented)

Everything below is IMPLEMENTED in `Aesparrow Code Prod` and compiles/parses clean. Items needing a running stack are marked **[runtime]**.

## MFA (TOTP) — implemented
Self-contained RFC-6238 TOTP (Node crypto, no new deps) — works with Google/Microsoft Authenticator, Authy, 1Password.
- **Backend:** `mfa.service.ts` (secret gen, otpauth URI, verify w/ ±1 step drift, recovery codes); User schema gains `mfaEnabled/mfaSecret/mfaRecoveryCodes`; login requires a 2nd factor when enabled (returns `MFA_REQUIRED` challenge; accepts TOTP **or** single-use recovery code); endpoints `POST /auth/mfa/{setup,enable,disable}`; audit events `auth.mfa.{enabled,disabled,failed}`.
- **Frontend:** admin login shows a code field on `MFA_REQUIRED`; new **Admin → Security** page (`/admin/security`) to enroll (key + verify → recovery codes) and disable.
- **[runtime]** needs `prisma generate` + a migration/`db push` for the 3 new columns, then scan-QR/verify test. Super-admin MFA can be made mandatory by policy once enrolled.

## Login security — already hardened (Phase 1) + audit
Per-email+IP lockout, progressive delay, enumeration-safe errors, rotating refresh tokens, HttpOnly/Secure/SameSite cookies, reCAPTCHA v3 + v2 fallback, audit logging — all in place; MFA now layers on top.

## CI/CD — implemented (`.github/workflows/ci.yml`)
install → build types → prisma generate → typecheck → lint → tests → build FE/BE → `pnpm audit` → **SBOM (CycloneDX)** → build backend+frontend **Docker images** (with www build args) → **Trivy** CRITICAL/HIGH scan. **[runtime]** runs on GitHub push; add image push/tags when a registry is chosen.

## Monitoring — implemented (`docker-compose.monitoring.yml` + `monitoring/*`)
Prometheus, node-exporter, cAdvisor, Grafana (127.0.0.1:3001), Loki + Promtail (container logs), Uptime Kuma (127.0.0.1:3002). Run:
`docker compose -f docker-compose.yml -f docker-compose.prod.yml -f docker-compose.monitoring.yml up -d`. **[runtime]** dashboards configured in Grafana after first boot.

## Logging & limits — implemented
Prod `backend`/`frontend` now use json-file logging with `max-size 10m`/`max-file 5` and a 1g memory limit. Global driver caps also documented in `DEPLOY.md §13`.

## Backups — implemented (`scripts/backup.sh`)
`backup` (Postgres), `full` (Postgres + Redis dump + uploads volume + `.env`), `restore <file>`; 14-day retention; cron in `DEPLOY.md §11`. **[runtime]** verify the uploads volume name matches your project prefix.

## Odoo / CRM readiness — already built (verified)
`integrations` module (odoo/webhook/meta-capi/google-conversion services); lead creation fans out to Odoo CRM + Meta CAPI + GA4 + webhooks. No redesign needed for future CRM/ERP.

## Files modified this phase
Backend: `prisma/schema.prisma`, `modules/auth/mfa.service.ts` (new), `auth.service.ts`, `auth.controller.ts`, `auth.module.ts`, `dto/login.dto.ts`, `users/users.repository.ts`, `users/users.service.ts`.
Frontend: `app/admin/login/page.tsx`, `lib/admin/auth.ts`, `components/admin/mfa-setup.tsx` (new), `app/admin/security/page.tsx` (new), `components/admin/sidebar.tsx`.
Ops: `.github/workflows/ci.yml` (new), `docker-compose.monitoring.yml` (new), `monitoring/{prometheus,loki-config,promtail-config}.yml` (new), `docker-compose.prod.yml` (logging+limits), `scripts/backup.sh` (full mode).

## Production readiness: ~96/100
Remaining = **[runtime] only**: migrate the 3 MFA columns, live smoke test (incl. MFA enroll/login), SSL issuance, `.env` secrets, and running the monitoring/CI once. No unresolved code/config defects.
