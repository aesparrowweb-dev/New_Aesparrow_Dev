#!/bin/sh
# Backend container entrypoint: waits for the DB (via Prisma), applies the
# schema, optionally seeds, then hands off to the container CMD.
#   PRISMA_STRATEGY = "push" (dev, default) | "deploy" (prod migrations)
#   RUN_SEED        = "true" (default) | "false"
set -e

cd /app

# In dev the source is bind-mounted, so (re)build the shared types package.
if [ -f /app/packages/types/tsconfig.json ] && [ "${NODE_ENV}" != "production" ]; then
  echo "🔧 Building @aesparrow/types…"
  pnpm --filter @aesparrow/types build || echo "⚠️  types build skipped"
fi

cd /app/apps/backend

echo "🔧 Generating Prisma client…"
pnpm exec prisma generate

if [ "${PRISMA_STRATEGY:-push}" = "deploy" ]; then
  echo "🗄️  Applying migrations (deploy)…"
  pnpm exec prisma migrate deploy
else
  echo "🗄️  Syncing schema (db push)…"
  pnpm exec prisma db push --skip-generate
fi

if [ "${RUN_SEED:-true}" = "true" ]; then
  echo "🌱 Seeding…"
  pnpm exec prisma db seed || echo "⚠️  seed skipped/failed (continuing)"
fi

# Safety net: always guarantee a working super admin so the admin panel is
# reachable even if the full content seed above failed. Idempotent; resets the
# password to SUPERADMIN_PASSWORD on every boot.
echo "🔑 Ensuring super admin…"
pnpm exec ts-node --transpile-only prisma/ensure-admin.ts || echo "⚠️  ensure-admin failed (check DB connection)"

echo "✅ Backend ready — starting: $*"
exec "$@"
