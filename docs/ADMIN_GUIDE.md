# Administrator Guide

The admin portal lives at **`/admin`** (sign in with an admin account). It's `noindex` and RBAC-protected.

## 1. Signing in

Go to `/admin/login`. The first super-admin is created from `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD` at seed time — change this password immediately after first login. reCAPTCHA runs invisibly if configured.

## 2. Managing content

Every content type has a screen under its sidebar group (Content, Homepage & About, Recruitment, etc.). Each screen lets you:
- **Add / Edit** via a slide-over form (text, rich fields, image upload, tags, JSON blocks).
- **Publish / Archive / Draft** to control what's live (only *Published* shows on the site).
- **Delete** and **search / paginate**.

Images upload through the Media library and are stored on the server/`/media`.

## 3. Managing users & roles

- **Administration → Users:** create users, assign roles (chips), enable/disable, delete. Safeguards prevent deleting your own account or the last active super-admin.
- **Administration → Roles:** view each role and its resolved permissions (read-only). Roles: `SUPER_ADMIN, ADMIN, MARKETING, HR, SALES, AUDITOR, CONTENT_MANAGER, EDITOR`.
- **Administration → Audit Log:** who did what, when, from which IP.

## 4. Configuring the site

- **System → Menus:** edit header/footer navigation without code.
- **System → Settings:** global JSON settings (contact details, footer, social links, `life` culture text, etc.).
- **System → Media:** upload/manage images and CVs.
- **System → Banners:** hero/keyed banners (e.g. `home_hero`).
- **Marketing & SEO → Tracking:** GTM/GA4/Google Ads/Meta Pixel IDs + consent toggle.
- **Marketing & SEO → Integrations:** see which CRM/ad integrations (Odoo, Meta CAPI, GA4, webhooks) are live (configured via env).
- **Marketing & SEO → Redirects:** manage 301/302 redirects for SEO.

## 5. Leads & engagement

- **Engagement → Leads:** contact-form submissions with a status pipeline (NEW → CONTACTED → QUALIFIED → WON/LOST). Leads also flow to Odoo/ad platforms if configured.
- **Engagement → Newsletter:** subscriber list.
- **Recruitment → Applicants:** job applications with CV download + status.

## 6. Deploying updates

Developers deploy via the prod compose stack (see `RELEASE_CHECKLIST.md`). Content changes made in the admin are live immediately (public pages revalidate via ISR within their `revalidate` window).

## 7. Backups & restore

> **Set this up before launch — it is currently not automated.**

**Backup (Postgres):**
```bash
docker compose exec postgres pg_dump -U <user> <db> | gzip > backup-$(date +%F).sql.gz
```
Schedule it (cron / managed PITR) and store off-host (S3 with lifecycle + encryption).

**Restore:**
```bash
gunzip -c backup-YYYY-MM-DD.sql.gz | docker compose exec -T postgres psql -U <user> <db>
```
Also back up the **media volume** (`uploads`) and your `.env`/secrets. Test the restore on a staging DB quarterly.

## 8. Monitoring the system

- Health: `GET /api/v1/health` (wire an uptime monitor to it).
- Logs: `docker compose logs -f`.
- Analytics/SEO health: **Dashboard** (active users, views, missing-SEO) + `/admin/analytics/seo-health`.
- **Recommended:** add external monitoring/alerting (see `PRODUCTION_AUDIT.md` §7) for 5xx rates, auth failures, and disk/DB usage.
