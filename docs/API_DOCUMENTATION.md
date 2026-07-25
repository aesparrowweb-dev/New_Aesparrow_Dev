# API Documentation

**Base URL:** `/api/v1` · **Auth:** JWT via HttpOnly cookies (access + refresh) · **Docs (dev):** interactive Swagger at `/api/docs`.

The Swagger UI is the always-current source of truth (generated from the code). This document explains the conventions and the most-used endpoints.

## Conventions

- **Versioning:** URI (`/api/v1/...`).
- **Auth:** send the `access_token` cookie (set on login). On 401, call `POST /auth/refresh` then retry. Public endpoints are marked `@Public()`.
- **Authorization:** admin endpoints require `(action, subject)` permissions; a 403 means the role lacks the grant.
- **Validation:** request bodies are whitelisted — unknown fields are rejected (`400`).
- **Pagination:** list endpoints accept `?page=&pageSize=&search=` and return `{ data, meta: { total, page, pageSize, totalPages } }`.
- **Throttling:** global limit; tighter on `/auth/login` and `/leads` (5/min/IP).

### Error envelope
```json
{
  "statusCode": 400,
  "message": ["email must be an email"],
  "error": "Bad Request",
  "path": "/api/v1/leads",
  "timestamp": "2026-07-07T10:00:00.000Z"
}
```

## Auth

| Method | Path | Auth | Body | Notes |
|---|---|---|---|---|
| POST | `/auth/login` | public | `{ email, password, captchaToken? }` | Sets cookies; returns `{ user, accessToken }`. reCAPTCHA v3 verified when configured. |
| POST | `/auth/refresh` | cookie | — | Rotates refresh token; reuse ⇒ family revoked. |
| POST | `/auth/logout` | cookie | — | Clears cookies. |
| GET | `/auth/me` | cookie | — | Current user + roles + permissions. |
| GET | `/health` | public | — | Liveness. |

**Example — login**
```bash
curl -i -X POST http://localhost/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@aesparrow.com","password":"...","captchaToken":"..."}'
```

## Public content (read-only, cached)

| Method | Path | Notes |
|---|---|---|
| GET | `/blogs` · `/blogs/:slug` | Published, paginated. |
| GET | `/services` · `/services/:slug` · `/services/:slug/:subSlug` | Nested sub-services. |
| GET | `/industries` · `/industries/:slug` · `/industries/cards` | Pages + cards. |
| GET | `/case-studies` · `/case-studies/:slug` | |
| GET | `/news` · `/news/:slug` | News + events. |
| GET | `/careers` · `/careers/:slug` | Jobs. |
| GET | `/testimonials` · `/clients` · `/certifications` · `/faqs` · `/team` | Flat content. |
| GET | `/home/services` · `/home/stats` · `/home/offerings` · `/home/vapt-services` | Homepage blocks. |
| GET | `/about/sections` · `/about/why-choose` | About blocks. |
| GET | `/menus/:location` · `/site-settings` · `/banners/:key` | CMS chrome. |
| GET | `/redirects` | Active redirects (consumed by the site middleware). |

## Public write (throttled + captcha)

| Method | Path | Body |
|---|---|---|
| POST | `/leads` | `{ name, email, phone?, countryCode?, company?, subject?, message, captchaToken? }` — phone validated per country (e.g. `+91` ⇒ 10 digits). |
| POST | `/newsletter/subscribe` · `/unsubscribe` | `{ email, source? }` |
| POST | `/careers/:slug/apply` | multipart: fields + CV file |
| POST | `/analytics/pageview` · `/event` | anonymous, no PII |

**Example — submit a lead**
```bash
curl -X POST http://localhost/api/v1/leads \
  -H 'Content-Type: application/json' \
  -d '{"name":"Jane","email":"jane@acme.com","countryCode":"+91","phone":"9876543210","message":"Need a VAPT quote"}'
```

## Admin (RBAC-protected)

Every content module exposes a uniform admin surface under `/admin/<module>`:

```
GET    /admin/<module>            list (search, filter, paginate)
GET    /admin/<module>/:id        one
POST   /admin/<module>            create
PATCH  /admin/<module>/:id        update
POST   /admin/<module>/:id/publish|archive|draft
POST   /admin/<module>/bulk       bulk action
DELETE /admin/<module>/:id        delete
```

Plus: `/admin/leads`, `/admin/newsletter`, `/admin/media`, `/admin/menus`, `/admin/site-settings`, `/admin/users`, `/admin/roles`, `/admin/audit-logs`, `/admin/redirects`, `/admin/integrations/status`, `/admin/analytics/summary|seo-health`.

**Example — create a blog (admin)**
```bash
curl -X POST http://localhost/api/v1/admin/blogs \
  -H 'Content-Type: application/json' --cookie 'access_token=...' \
  -d '{"title":"Security 101","category":"Guides","description":"...","status":"PUBLISHED"}'
```

> For exact request/response schemas of every endpoint, run the stack and open **`/api/docs`** (Swagger, non-production).
