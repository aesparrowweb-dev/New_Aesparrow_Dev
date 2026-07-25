# Database

**Engine:** PostgreSQL 16 · **ORM:** Prisma · **Models:** 39 · snake_case table mappings, `cuid()` primary keys.

## 1. Domains

| Domain | Tables |
|---|---|
| Auth / RBAC | `users`, `roles`, `permissions`, `user_roles`, `role_permissions`, `refresh_tokens`, `audit_logs` |
| Content (slugged) | `blogs`, `services`, `sub_services`, `industry_pages`, `case_studies`, `news_posts`, `jobs` |
| Content (flat) | `testimonials`, `trusted_companies` (clients), `certifications`, `faqs`, `team_members`, `industries` (cards), `home_services`, `project_stats`, `about_sections`, `why_choose`, `vapt_services`, `aesparrow_services` (offerings), `banners` |
| Recruitment | `jobs`, `job_applications` |
| Platform | `leads`, `newsletter_subscribers`, `site_settings`, `menus`, `menu_items`, `media_assets`, `page_views`, `analytics_events`, `redirects` |

Every CMS entity carries `status` (`ContentStatus`: DRAFT/PUBLISHED/ARCHIVED) and most carry `displayOrder` + `createdAt/updatedAt`. Enums: `ContentStatus`, `LeadStatus`, `SubscriberStatus`, `NewsType`, `ApplicationStatus`.

## 2. ER diagram (core)

```mermaid
erDiagram
  User ||--o{ UserRole : has
  Role ||--o{ UserRole : grants
  Role ||--o{ RolePermission : has
  Permission ||--o{ RolePermission : in
  User ||--o{ RefreshToken : owns
  User ||--o{ AuditLog : actor
  User ||--o{ MediaAsset : uploaded

  Service ||--o{ SubService : contains
  Job ||--o{ JobApplication : receives
  Menu ||--o{ MenuItem : contains
  MenuItem ||--o{ MenuItem : parent

  User {
    string id PK
    string email UK
    string passwordHash
    boolean isActive
  }
  Role { string id PK  string name UK }
  Permission { string id PK  string action  string subject }
  Service { string id PK  string slug UK  enum status }
  SubService { string id PK  string slug  string serviceId FK }
  Lead { string id PK  string email  enum status }
  Redirect { string id PK  string fromPath UK  string toPath  int statusCode }
```

## 3. Relationships & constraints

- `User ↔ Role ↔ Permission` are many-to-many via `user_roles` / `role_permissions` (composite unique keys).
- `SubService.serviceId → Service.id` (`onDelete: Cascade`); sub-service slug is unique **within** a parent.
- `JobApplication.jobId → Job.id` (`onDelete: Cascade`).
- `MenuItem.parentId → MenuItem.id` (self-relation for nested nav).
- Uniques: `users.email`, `roles.name`, `redirects.fromPath`, `site_settings.key`, `menus.location`, slugs on content tables.

## 4. Indexes

Declared on the common access patterns:
- Content tables: `@@index([status, displayOrder])` / `([status, postedDate])` for public list queries.
- `job_applications`: `([jobId, status])`, `([email])`.
- `redirects`: `([isActive])`.
- `audit_logs` / `page_views`: time-ordered access (add `createdAt` indexes before high volume).

> **Action (see PRODUCTION_AUDIT §5):** validate these with `EXPLAIN ANALYZE` on the hot list endpoints once the DB is seeded at realistic volume; add composite/partial indexes where the planner shows sequential scans.

## 5. Migration strategy

- **Source of truth:** `apps/backend/prisma/schema.prisma`.
- **Dev:** `prisma db push` (fast, schema-sync) + seed, run by the backend entrypoint.
- **Prod:** **`prisma migrate deploy`** only — generate migrations in dev (`prisma migrate dev --name <change>`), commit them, and apply on deploy. Never `db push` in prod.
- **Seed:** `prisma/seed.ts` is idempotent (upserts) and dev-only (`RUN_SEED=false` in prod).
- **Backups (required):** automated `pg_dump` (or managed PITR) on a schedule + a **tested restore**. See `ADMIN_GUIDE.md` and `RELEASE_CHECKLIST.md`.

## 6. Conventions for adding a table

1. Add the model to `schema.prisma` (snake_case `@@map`, `cuid()` id, `status`/`displayOrder`/timestamps for CMS entities, indexes on filter columns).
2. `prisma migrate dev --name add_<thing>` → commit the migration.
3. Expose it via a module (`controller → service → repository`) with DTO validation + RBAC subject.
4. Add the admin screen (`ContentTable` + `formFields`) and, if public, an ISR page + sitemap entry.
