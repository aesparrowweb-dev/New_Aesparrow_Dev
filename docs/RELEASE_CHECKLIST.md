# Release Checklist

Run through this for every production deploy. Owner signs off each section.

## 0. Pre-flight (once, before first launch)
- [ ] `pnpm install` run and **`pnpm-lock.yaml` committed**.
- [ ] Real secrets set + rotated (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, DB creds, API keys); `.env` git-ignored.
- [ ] TLS/HTTPS terminating in front of Nginx; HSTS enabled.
- [ ] Automated Postgres backups + **tested restore**; media volume backed up.
- [ ] Uptime monitor on `/api/v1/health`; log aggregation + alerting wired.
- [ ] reCAPTCHA + tracking IDs configured; consent banner behaviour confirmed.

## 1. Security verification
- [ ] CI `pnpm audit` green (no High/Critical).
- [ ] No secrets in the image or logs; Swagger disabled in prod (`NODE_ENV=production`).
- [ ] CORS allowlist = production domains; `COOKIE_SECURE=true`.
- [ ] CSP validated in the browser (no blocked scripts).

## 2. Performance verification
- [ ] Lighthouse ≥ 90 (Perf/SEO/Best-Practices) on Home/Service/Blog.
- [ ] Core Web Vitals within budget (LCP < 2.5 s, CLS < 0.1, INP < 200 ms).
- [ ] Gzip/brotli on; static + media cached (CDN if available).

## 3. Database migration
- [ ] Migrations reviewed and **backwards-compatible** (expand → migrate → contract for breaking changes).
- [ ] `prisma migrate deploy` runs cleanly on a staging copy first.
- [ ] Backup taken **immediately before** applying migrations in prod.

## 4. Backup verification
- [ ] Latest backup exists and restores successfully to a scratch DB.
- [ ] Backup retention + off-site storage confirmed.

## 5. Build & deploy
- [ ] Version bumped; `CHANGELOG.md` updated; tag `vX.Y.Z`.
- [ ] `docker compose -f docker-compose.yml -f docker-compose.prod.yml build`.
- [ ] Deploy; confirm containers healthy (`docker compose ps`, healthchecks green).

## 6. Smoke testing (post-deploy)
- [ ] Home, About, a Service + sub-service, an Industry, a Blog, Careers, Contact all render.
- [ ] Contact form submits → lead appears in admin (+ Odoo/email if configured).
- [ ] Admin login works; create/edit/publish a content item.
- [ ] `sitemap.xml`, `robots.txt`, `/llms.txt` reachable; a legacy URL 301s correctly.

## 7. Monitoring verification
- [ ] Error rate, latency, and resource dashboards showing data.
- [ ] Alerts fire on a synthetic 5xx / health-check failure.

## 8. Rollback plan
- [ ] Previous image tag known and pullable.
- [ ] Rollback = redeploy previous tag; if a migration must be reverted, restore the pre-migration backup (prefer forward-fix for data-bearing changes).
- [ ] Rollback rehearsed at least once on staging.

**Release approved by:** _____________  **Date:** _________
