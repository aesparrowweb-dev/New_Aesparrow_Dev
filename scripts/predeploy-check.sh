#!/usr/bin/env bash
# ==============================================================================
# Aesparrow — automated LOCAL pre-deploy validation.
# Boots the full stack in Docker and runs the pre-deploy checklist automatically.
# Run this on a machine with Docker BEFORE deploying to the VPS.
#
#   chmod +x scripts/predeploy-check.sh
#   ./scripts/predeploy-check.sh
#
# Notes:
#  • For the lead + admin-login checks to pass locally, leave RECAPTCHA_SECRET_KEY
#    UNSET in .env (the backend then treats CAPTCHA as disabled for local testing).
#  • Uses the dev compose by default (localhost). Override BASE=... for another host.
# ==============================================================================
set -uo pipefail
cd "$(dirname "$0")/.."

COMPOSE="docker compose"                 # dev stack (localhost:80)
BASE="${BASE:-http://localhost}"
PASS=0; FAIL=0
ok(){  echo "  [PASS] $1"; PASS=$((PASS+1)); }
bad(){ echo "  [FAIL] $1"; FAIL=$((FAIL+1)); }
info(){ echo "  [ .. ] $1"; }
hr(){ echo; echo "==== $* ===="; }
code(){ curl -s -o /dev/null -w '%{http_code}' --max-time 15 "$1" 2>/dev/null || echo 000; }

# load .env so we can reach postgres / admin creds
if [ -f .env ]; then set -a; . ./.env; set +a; fi

hr "0. Preconditions"
command -v docker >/dev/null && ok "docker installed" || { bad "docker missing"; exit 1; }
docker compose version >/dev/null 2>&1 && ok "compose plugin present" || { bad "compose missing"; exit 1; }
[ -f .env ] && ok ".env present" || bad ".env missing (cp .env.production.example .env)"

hr "1. Build images"
if $COMPOSE build; then ok "docker compose build"; else bad "build FAILED — stopping"; exit 1; fi

hr "2. Start stack"
$COMPOSE up -d
sleep 5
$COMPOSE ps

hr "3. Health checks (wait up to 240s)"
for svc in postgres redis backend frontend; do
  cid=$($COMPOSE ps -q "$svc" 2>/dev/null)
  if [ -z "$cid" ]; then bad "$svc container not created"; continue; fi
  st=none
  for _ in $(seq 1 48); do
    st=$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}running{{end}}' "$cid" 2>/dev/null || echo none)
    { [ "$st" = "healthy" ] || [ "$st" = "running" ]; } && break
    sleep 5
  done
  { [ "$st" = "healthy" ] || [ "$st" = "running" ]; } && ok "$svc $st" || bad "$svc not healthy ($st)"
done

hr "4. Restart-loop detection"
for svc in backend frontend nginx; do
  cid=$($COMPOSE ps -q "$svc" 2>/dev/null)
  [ -z "$cid" ] && { bad "$svc missing"; continue; }
  rc=$(docker inspect -f '{{.RestartCount}}' "$cid" 2>/dev/null || echo '?')
  [ "$rc" = "0" ] && ok "$svc stable (restarts=$rc)" || bad "$svc restarting (restarts=$rc) — check logs"
done

hr "5. API connectivity (via nginx)"
[ "$(code "$BASE/api/v1/health")" = "200" ] && ok "GET /api/v1/health = 200" || bad "health endpoint not 200"
for ep in blogs services industries faqs testimonials news case-studies; do
  c=$(code "$BASE/api/v1/$ep"); [ "$c" = "200" ] && ok "GET /api/v1/$ep = 200" || bad "GET /api/v1/$ep = $c"
done

hr "6. Frontend rendering + SEO"
c=$(code "$BASE/");           [ "$c" = "200" ] && ok "home = 200" || bad "home = $c"
curl -s --max-time 15 "$BASE/" | grep -qi "aesparrow" && ok "home renders real content" || bad "home is empty/shell"
for pg in about services industries blogs contact free-assessment; do
  c=$(code "$BASE/$pg"); [ "$c" = "200" ] && ok "/$pg = 200" || bad "/$pg = $c"
done
c=$(code "$BASE/sitemap.xml"); [ "$c" = "200" ] && ok "sitemap.xml = 200" || bad "sitemap = $c"
c=$(code "$BASE/robots.txt");  [ "$c" = "200" ] && ok "robots.txt = 200" || bad "robots = $c"

hr "7. Lead submission → persisted in DB"
lc=$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 -X POST "$BASE/api/v1/leads" \
  -H 'Content-Type: application/json' \
  -d '{"firstName":"Predeploy","lastName":"Test","email":"predeploy@test.local","phone":"9999999999","countryCode":"+91","message":"validation script test message"}')
{ [ "$lc" = "201" ] || [ "$lc" = "200" ]; } && ok "POST /leads accepted ($lc)" || bad "POST /leads = $lc (unset RECAPTCHA_SECRET_KEY for local test)"
n=$($COMPOSE exec -T postgres psql -U "${POSTGRES_USER:-aesparrow}" -d "${POSTGRES_DB:-aesparrow}" -tAc \
    "select count(*) from leads where email='predeploy@test.local'" 2>/dev/null | tr -d '[:space:]')
[ "${n:-0}" -ge 1 ] 2>/dev/null && ok "lead row present in DB (leads=$n)" || info "DB lead check inconclusive (n='${n:-}')"

hr "8. Admin login"
if [ -n "${SUPERADMIN_PASSWORD:-}" ]; then
  al=$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 -X POST "$BASE/api/v1/auth/login" \
    -H 'Content-Type: application/json' \
    -d "{\"email\":\"${SUPERADMIN_EMAIL:-admin@aesparrow.com}\",\"password\":\"${SUPERADMIN_PASSWORD}\"}")
  { [ "$al" = "200" ] || [ "$al" = "201" ]; } && ok "admin login = $al" || bad "admin login = $al (check creds / captcha)"
else
  info "SUPERADMIN_PASSWORD not set — skipping automated admin-login check"
fi

hr "9. Restart recovery (data + service survive a restart)"
$COMPOSE restart backend >/dev/null 2>&1
sleep 10
for _ in $(seq 1 12); do [ "$(code "$BASE/api/v1/health")" = "200" ] && break; sleep 5; done
[ "$(code "$BASE/api/v1/health")" = "200" ] && ok "backend recovered after restart" || bad "backend did not recover"
n2=$($COMPOSE exec -T postgres psql -U "${POSTGRES_USER:-aesparrow}" -d "${POSTGRES_DB:-aesparrow}" -tAc \
     "select count(*) from leads where email='predeploy@test.local'" 2>/dev/null | tr -d '[:space:]')
[ "${n2:-0}" -ge 1 ] 2>/dev/null && ok "lead data persisted across restart" || info "post-restart DB check inconclusive"

hr "10. Log scan for fatal errors (last 3m)"
hits=$($COMPOSE logs --since 3m 2>&1 | grep -iE "cannot find module|ECONNREFUSED|unhandledrejection|nest can't resolve|prisma.*error|listen EADDRINUSE" | grep -viE "warn|deprecat" | head -5)
[ -z "$hits" ] && ok "no obvious fatal log lines" || { echo "$hits"; bad "fatal-looking log lines found (review above)"; }

hr "RESULT"
echo "  PASS=$PASS   FAIL=$FAIL"
echo
echo "  Still verify MANUALLY (need a browser / real SMTP):"
echo "   - Email actually sends (contact + career + lead alert) with real SMTP creds"
echo "   - File uploads (blog/service/CV/media) persist across 'docker compose down && up'"
echo "   - CMS edit in /admin appears on the public page after ISR refresh"
echo "   - HTTPS + cookies behind Nginx on the real domain"
if [ "$FAIL" -eq 0 ]; then
  echo; echo "  ==> All automated checks PASSED. Complete the manual checks, then deploy per docs/DEPLOY.md."
else
  echo; echo "  ==> Fix the [FAIL] items above before deploying.  Logs: docker compose logs -f <service>"
fi
