# syntax=docker/dockerfile:1
# ──────────────────────────────────────────────────────────────────────────────
# Aesparrow Backend (NestJS + Prisma) — multi-stage image.
# Targets:
#   dev    → hot-reload dev server (source bind-mounted by docker-compose)
#   build  → compiles types + backend, generates Prisma client
#   prod   → slim runtime running the compiled server
# Build context is the REPO ROOT (so the pnpm workspace is available).
# ──────────────────────────────────────────────────────────────────────────────

FROM node:20-bookworm-slim AS base
ENV PNPM_HOME=/pnpm \
    PATH=/pnpm:$PATH \
    NODE_ENV=development
# openssl: required by Prisma engines. build-essential/python3: native deps (argon2).
RUN apt-get update && apt-get install -y --no-install-recommends \
    openssl ca-certificates python3 make g++ \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@9.12.0 --activate
WORKDIR /app

# ── deps: install the full workspace (cached on manifest changes) ──────────────
FROM base AS deps
COPY pnpm-workspace.yaml package.json ./
COPY packages/config/package.json packages/config/package.json
COPY packages/types/package.json packages/types/package.json
COPY apps/backend/package.json apps/backend/package.json
COPY apps/frontend/package.json apps/frontend/package.json
RUN pnpm install --no-frozen-lockfile

# ── dev: source is mounted at runtime; entrypoint prepares DB then starts ──────
FROM base AS dev
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/backend/node_modules ./apps/backend/node_modules
COPY . .
COPY apps/backend/docker-entrypoint.sh /usr/local/bin/backend-entrypoint
RUN chmod +x /usr/local/bin/backend-entrypoint
EXPOSE 4000
ENTRYPOINT ["backend-entrypoint"]
CMD ["pnpm", "--filter", "@aesparrow/backend", "dev"]

# ── build: compile everything ─────────────────────────────────────────────────
FROM deps AS build
COPY . .
RUN pnpm --filter @aesparrow/types build \
  && pnpm --filter @aesparrow/backend exec prisma generate \
  && pnpm --filter @aesparrow/backend build \
  && pnpm prune --prod

# ── prod: minimal runtime ─────────────────────────────────────────────────────
FROM base AS prod
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages/types/dist ./packages/types/dist
COPY --from=build /app/packages/types/package.json ./packages/types/package.json
COPY --from=build /app/apps/backend/dist ./apps/backend/dist
COPY --from=build /app/apps/backend/node_modules ./apps/backend/node_modules
COPY --from=build /app/apps/backend/package.json ./apps/backend/package.json
COPY --from=build /app/apps/backend/prisma ./apps/backend/prisma
COPY apps/backend/docker-entrypoint.sh /usr/local/bin/backend-entrypoint
RUN chmod +x /usr/local/bin/backend-entrypoint
WORKDIR /app/apps/backend
EXPOSE 4000
ENTRYPOINT ["backend-entrypoint"]
CMD ["node", "dist/main.js"]
