# Run Aesparrow locally in Docker (single merged repo)

Requirements: Docker Desktop running.

## 1. Create your local .env
```bash
cp .env.production.example .env
open -e .env
```
Set these for a LOCAL test (no domain/SSL):
```
NEXT_PUBLIC_SITE_URL=http://localhost
NEXT_PUBLIC_API_URL=http://localhost/api/v1
CORS_ORIGINS=http://localhost,http://localhost:3000
COOKIE_SECURE=false
COOKIE_DOMAIN=localhost
PRISMA_STRATEGY=push
RUN_SEED=true
```
Also set (any strong text is fine locally):
JWT_ACCESS_SECRET, JWT_REFRESH_SECRET (min 32 chars each), POSTGRES_PASSWORD,
SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD. reCAPTCHA/SMTP can stay blank locally.

## 2. Start it (project name: aesp-prod)
```bash
docker compose -p aesp-prod up -d --build
docker compose -p aesp-prod ps
```
Wait ~60s on first run, then watch the backend finish setting up the DB:
```bash
docker compose -p aesp-prod logs -f backend    # look for "Nest application successfully started", then Ctrl-C
```

## 3. Open
- Site:        http://localhost
- Admin:       http://localhost/admin/login   (use your SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD)
- API health:  http://localhost/api/v1/health

If http://localhost is slow the first time, the frontend is still compiling — wait a few
seconds and refresh (nginx now starts without waiting for the frontend, so a first-hit
502 just means "compiling", not broken).

## Stop / restart / rebuild
```bash
docker compose -p aesp-prod down          # stop
docker compose -p aesp-prod up -d         # start again (no rebuild)
docker compose -p aesp-prod up -d --build # rebuild after code changes
```

## If something errors
```bash
docker compose -p aesp-prod logs --tail=50 backend
docker compose -p aesp-prod logs --tail=50 frontend
```
The backend refuses to start if JWT secrets are under 32 chars or DATABASE_URL is wrong —
the log line will say which.
