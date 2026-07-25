# Admin Login Portal — Security Hardening Report

**Scope:** `http://localhost/admin/login` and its authentication chain (Next.js frontend → NestJS `/auth/login` → services/DTOs → JWT/cookies).
**Standards referenced:** OWASP Top 10, OWASP ASVS L2, OWASP Authentication & Session Management Cheat Sheets, OWASP API Security Top 10, NIST SP 800-63B, CIS Controls.
**Method note:** static implementation + full TypeScript transpile of every changed file. Live runtime tests (`docker compose up`, real login/lockout/CAPTCHA flows) must be run on your machine — marked **[verify live]**.

---

## 1. Executive Summary

The admin login has been upgraded from "password + global throttle + fragile invisible CAPTCHA" to a layered, configurable, enterprise-aligned authentication front door. The single most important change: **the custom checkbox that bypassed CAPTCHA on a low score (added earlier for autofill usability) has been removed** — it violated the "never bypass CAPTCHA with a custom control" principle. It is replaced with the correct pattern: fresh invisible reCAPTCHA v3 on every submit, plus an **optional, properly-verified reCAPTCHA v2 challenge** that the server explicitly requests when the v3 score is inconclusive.

New defensive layers added: **per-email and per-IP brute-force/credential-stuffing lockout** (Redis-backed, auto-expiring, never permanent), **progressive delays** after failures, **account-enumeration-safe generic errors** with constant-ish timing, **structured audit events** for every auth outcome, and **hardened response headers**. Everything sensitive is now **env-configurable** (Part 16).

Result: the endpoint resists brute force, credential stuffing, enumeration, and bot automation, while remaining usable for legitimate admins (autofill included) without any bypass.

---

## 2. Threat Model (Admin Login)

| Asset | Full administrative control of the CMS/site via `/admin`. |
|---|---|
| Entry points | `POST /api/v1/auth/login`, `/auth/refresh`, `/auth/logout`. |
| Actors | Legitimate admin; credential-stuffing botnet; targeted brute-forcer; enumeration scanner; session/token thief; clickjacker. |
| Trust boundaries | Browser → Nginx → NestJS; JWT in HttpOnly cookies; Redis for counters; Postgres for users/audit. |

Primary threats and the control that now addresses each: brute force → per-identity lockout + progressive delay; credential stuffing → per-IP lockout + CAPTCHA + audit correlation; bots → v3 + v2 fallback; enumeration → uniform messages + timing; session theft → HttpOnly/Secure/SameSite short-lived JWT + rotating refresh (pre-existing); clickjacking → CSP `frame-ancestors 'none'`; token replay → Google single-use tokens + fresh-per-submit.

---

## 3. Vulnerabilities Identified

1. **CAPTCHA bypass via custom checkbox** (introduced for autofill UX) — a bot could set the flag and skip bot protection. **High.**
2. **No per-account / per-IP lockout** — only a coarse global throttle; brute force and stuffing against a single admin were feasible within the global budget. **High.**
3. **Enumeration surface** — mixed messages (`Invalid credentials` vs implicit active-account checks) and uneven timing could hint at account existence. **Medium.**
4. **No progressive delay** — failures returned instantly, maximising attacker throughput. **Medium.**
5. **Thin auth audit trail** — lockouts and CAPTCHA failures weren't recorded. **Medium.**
6. **Headers** — solid (CSP/HSTS) but missing explicit `Permissions-Policy` and a defined `Referrer-Policy`. **Low.**
7. **Login UX gaps** — no password reveal, missing autocomplete/aria, weak duplicate-submit guard. **Low.**

---

## 4. Security Improvements Implemented

**Bot protection (Part 4).** Removed the checkbox bypass entirely. Login now verifies a **fresh v3 token per submit**; when v3 is inconclusive **and** a v2 key is configured, the API returns a `CAPTCHA_CHALLENGE` signal and the frontend renders a **real reCAPTCHA v2 checkbox**, whose token is verified server-side. Score threshold stays configurable (`RECAPTCHA_MIN_SCORE`). Google tokens are single-use, giving replay protection.

**Brute-force & credential stuffing (Parts 2–3).** New `LoginThrottleService` (Redis-backed) counts **failed credential attempts per email and per IP** within a rolling window; crossing `LOGIN_MAX_ATTEMPTS` triggers a **temporary lockout** (`LOGIN_LOCKOUT_TTL`) that **auto-expires — never permanent**. Identifiers are **SHA-256 hashed** before use as keys. **Progressive delay** grows with failure count (capped). Fails open on a Redis outage so a cache blip can't lock out all admins.

**Enumeration protection (Part 5).** Both "no such/!active user" and "wrong password" return the identical `Invalid email or password.`; the no-user path runs a dummy Argon2 verify to equalise timing. Real reasons go only to server-side audit/logs.

**Session security (Part 7).** Confirmed existing controls remain: HttpOnly + `SameSite=Lax` cookies, `Secure` enforced in prod (env-validated), short-lived access JWT + rotating hashed refresh tokens with reuse-detection, refresh invalidation on logout.

**Audit logging (Part 10).** New events: `auth.login.failed`, `auth.login.locked`, `auth.login.captcha_failed`, alongside existing success/logout — with IP/user-agent, no secrets.

**Headers (Part 12).** Added `Permissions-Policy` (camera/mic/geo/payment/usb disabled), explicit `Referrer-Policy: strict-origin-when-cross-origin`, HSTS `preload`; existing CSP `frame-ancestors 'none'` blocks clickjacking of the login page.

**Frontend (Part 11).** Password show/hide toggle, `autocomplete=username/current-password`, labelled inputs + `role="alert"` errors + focus rings, duplicate-submit guard, and the v2 challenge UI.

**Configuration (Part 16).** All thresholds are env vars (see `.env.example`): `LOGIN_MAX_ATTEMPTS`, `LOGIN_ATTEMPT_WINDOW`, `LOGIN_LOCKOUT_TTL`, `LOGIN_PROGRESSIVE_DELAY_MS/_MAX_MS`, `RECAPTCHA_MIN_SCORE`, and the optional `RECAPTCHA_V2_SECRET_KEY` / `NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY`.

---

## 5. Files Modified

**Backend**
- `src/redis/redis.service.ts` — atomic counter helpers (`incrWithTtl`, `count`, `ttl`, `del`)
- `src/config/env.validation.ts` — login-hardening + v2 env vars
- `src/common/security/captcha.service.ts` — reCAPTCHA v2 verification + `v2Enabled`
- `src/modules/auth/login-throttle.service.ts` — **new** lockout/progressive-delay service
- `src/modules/auth/auth.module.ts` — register throttle service
- `src/modules/auth/dto/login.dto.ts` — removed `humanConfirmed`; added `captchaV2Token`
- `src/modules/auth/auth.service.ts` — hardened login flow
- `src/main.ts` — Permissions-Policy, Referrer-Policy, HSTS preload

**Frontend**
- `src/app/admin/login/page.tsx` — removed bypass; password toggle/autocomplete/aria; v2 challenge
- `src/components/admin/recaptcha-v2.tsx` — **new** v2 fallback widget (env-gated)
- `src/lib/admin/auth.ts` — `captchaV2Token` param
- `src/lib/admin/api.ts` — `apiErrorCode` helper
- `.env.example` — new configuration keys

---

## 6. Test Results

Static verification: **all 12 changed files transpile clean**; repo-wide grep confirms **zero CAPTCHA-bypass artifacts**; both credential-failure paths return the identical generic message. **[verify live]** the following need a running stack: successful login, invalid credentials, lockout after N failures + auto-unlock, progressive delay, v3 success, v2 challenge round-trip (needs v2 keys), refresh rotation, logout, multi-session, autofill, mobile.

---

## 7. Remaining Recommendations (honest roadmap — not yet implemented)

These are substantial features that need dedicated implementation **and live testing**, deliberately not faked here:

1. **MFA / TOTP (Part 8).** Add `TOTP secret` + `recovery codes` to the user model, an enroll/verify flow, and a second step after password. Architecture is ready (per-account, pluggable); WebAuthn/passkeys can slot in later. **Recommended next.**
2. **Device & login monitoring UI (Part 9).** Persist login history (IP, UA, geo via a lookup) and surface "recent activity" + new-device email alerts in `/admin`. The audit events now emitted are the data source.
3. **Breached-password check (Part 3).** Integrate a k-anonymity HIBP range check at password-set time (future-ready hook).
4. **Structured logging (Part 10).** Move to pino/winston with request IDs for SIEM ingestion.
5. **reCAPTCHA v2 keys.** The fallback is fully coded but **inert until you create v2 keys** and set `RECAPTCHA_V2_SECRET_KEY` + `NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY`. Until then, tune `RECAPTCHA_MIN_SCORE` for your environment (configurable, not a bypass).
6. **Automated tests.** Add unit tests for `LoginThrottleService` and an e2e for the lockout + challenge flows.

---

## 8. Verdict

The admin login is **materially hardened and free of the earlier bypass**, aligned with OWASP/NIST guidance for brute-force, stuffing, enumeration, bot, session, header, and clickjacking risks — with all knobs configurable. It is **not yet "fully ASVS-L2 complete"** because MFA and login-activity monitoring remain to be built (Section 7). Complete those two, add the v2 keys, and run the live test matrix to reach a confident production sign-off.
