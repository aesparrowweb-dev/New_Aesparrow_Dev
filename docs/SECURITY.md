# Security

This documents the security controls in place and the hardening checklist for production. For the full findings and priorities, see `PRODUCTION_AUDIT.md` §4.

## Controls in place

| Area | Implementation |
|---|---|
| Password storage | **Argon2id** (OWASP-recommended). |
| Sessions | Stateless JWT access (15 m) + rotating **hashed** refresh (14 d) with **reuse detection** (theft ⇒ family revoked). |
| Cookies | HttpOnly, SameSite=Lax, `Secure` in prod; refresh cookie path-scoped to `/api/v1/auth`. |
| AuthZ | Global `JwtAuthGuard` + `PermissionsGuard`; `(action, subject)` RBAC with wildcard resolution. |
| Input validation | Global `ValidationPipe` (`whitelist + forbidNonWhitelisted + transform`) — anti mass-assignment. Per-country phone validator. |
| Bot protection | reCAPTCHA v3 (score + action) on login + contact; throttled endpoints. |
| Injection | Prisma parameterises all queries; no raw SQL. |
| Headers | Helmet on the API (CSP/HSTS/frame-ancestors); Nginx security headers + CSP at the edge. |
| CORS | Explicit origin allowlist + credentials (no `*`). |
| Rate limiting | `@nestjs/throttler` global + tight login/contact limits. |
| Secrets | Zod-validated env at boot; **no** in-source secrets; boot fails on weak config. |
| Audit | `audit_logs` on mutations + auth events. |
| Uploads | MIME allowlist + 10 MB cap + randomized filenames. |

## OWASP mapping (summary)

| OWASP Top 10 (2021) | Status |
|---|---|
| A01 Broken Access Control | ✅ RBAC guards, default-deny |
| A02 Cryptographic Failures | ✅ Argon2id, hashed refresh; ⚠️ enable TLS |
| A03 Injection | ✅ Prisma parameterised |
| A04 Insecure Design | ✅ layered, validated, audited |
| A05 Misconfiguration | ⚠️ enable HTTPS/HSTS; commit lockfile |
| A06 Vulnerable Components | ⚠️ add lockfile + `pnpm audit` (CI added) |
| A07 Auth Failures | ✅ strong auth; throttle + captcha |
| A08 Integrity Failures | ⚠️ pin deps; sign images (roadmap) |
| A09 Logging/Monitoring | ⚠️ add aggregation + alerting |
| A10 SSRF | ⚠️ restrict `next/image` hosts + webhook egress |

## Production hardening checklist

- [ ] **TLS/HTTPS** terminated in front of Nginx; **HSTS** header enabled (uncomment once HTTPS is enforced).
- [ ] Commit `pnpm-lock.yaml`; enable Dependabot + the CI `pnpm audit` gate.
- [ ] Rotate all secrets (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, DB creds, API keys) before launch; confirm `.env` is git-ignored.
- [ ] Move throttler storage to **Redis** (global limits behind a load balancer).
- [ ] Restrict `next/image` `remotePatterns` to your media/CDN hosts.
- [ ] Add outbound `fetch` timeouts (Odoo/Meta/GA/webhook) via `AbortSignal.timeout`.
- [ ] Structured logging (pino) + alerting on 5xx / auth-failure / captcha-reject spikes.
- [ ] DB least privilege (app role ≠ migration role; no superuser at runtime).
- [ ] Media served from a separate origin/CDN; block or sanitize SVG uploads.
- [ ] Configure the reCAPTCHA keys (`RECAPTCHA_SECRET_KEY`, `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`) and set a sensible `RECAPTCHA_MIN_SCORE`.

## Reporting

Security issues should be reported privately to the maintainers (add a `security@aesparrow.com` contact). Do not open public issues for vulnerabilities.
