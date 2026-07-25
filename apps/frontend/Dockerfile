# syntax=docker/dockerfile:1
# ──────────────────────────────────────────────────────────────────────────────
# Aesparrow Frontend (Next.js App Router) — multi-stage image.
# Targets: dev (hot reload), build, prod (Next standalone runtime).
# Build context is the REPO ROOT.
# ──────────────────────────────────────────────────────────────────────────────

FROM node:20-bookworm-slim AS base
ENV PNPM_HOME=/pnpm \
    PATH=/pnpm:$PATH \
    NEXT_TELEMETRY_DISABLED=1
RUN corepack enable && corepack prepare pnpm@9.12.0 --activate
WORKDIR /app

# ── deps ──────────────────────────────────────────────────────────────────────
FROM base AS deps
COPY pnpm-workspace.yaml package.json ./
COPY packages/config/package.json packages/config/package.json
COPY packages/types/package.json packages/types/package.json
COPY apps/frontend/package.json apps/frontend/package.json
COPY apps/backend/package.json apps/backend/package.json
RUN pnpm install --no-frozen-lockfile

# ── dev: source mounted at runtime; Next dev server with HMR ──────────────────
FROM base AS dev
ENV NODE_ENV=development \
    WATCHPACK_POLLING=true
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/frontend/node_modules ./apps/frontend/node_modules
COPY . .
EXPOSE 3000
CMD ["pnpm", "--filter", "@aesparrow/frontend", "dev"]

# ── build: produce standalone server ──────────────────────────────────────────
FROM deps AS build
# NEXT_PUBLIC_* must be present at build time — Next inlines them into the client
# bundle. Passed as build args from docker-compose.prod.yml (defaults to prod domain).
ARG NEXT_PUBLIC_API_URL=https://aesparrow.com/api/v1
ARG NEXT_PUBLIC_SITE_URL=https://aesparrow.com
ARG NEXT_PUBLIC_RECAPTCHA_SITE_KEY=
ARG NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY=
ENV NODE_ENV=production \
    NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_RECAPTCHA_SITE_KEY=$NEXT_PUBLIC_RECAPTCHA_SITE_KEY \
    NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY=$NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY
COPY . .
RUN pnpm --filter @aesparrow/types build \
  && pnpm --filter @aesparrow/frontend build

# ── prod: minimal standalone runtime ──────────────────────────────────────────
FROM node:20-bookworm-slim AS prod
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000
WORKDIR /app
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=build /app/apps/frontend/.next/standalone ./
COPY --from=build /app/apps/frontend/.next/static ./apps/frontend/.next/static
COPY --from=build /app/apps/frontend/public ./apps/frontend/public
USER nextjs
EXPOSE 3000
CMD ["node", "apps/frontend/server.js"]
