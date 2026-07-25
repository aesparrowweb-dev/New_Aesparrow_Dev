#!/usr/bin/env bash
# ──────────────────────────────────────────────────────────────
# Aesparrow — one-command local start (macOS / Linux).
# Creates .env with strong generated secrets on first run, then
# builds and starts the whole stack with Docker Compose.
# Usage:  ./scripts/start.sh
# ──────────────────────────────────────────────────────────────
set -euo pipefail

# Move to the project root (this script lives in ./scripts)
cd "$(dirname "$0")/.."

# 1) Docker must be running
if ! docker info >/dev/null 2>&1; then
  echo "❌ Docker isn't running. Open Docker Desktop, wait until it's ready, then re-run this."
  exit 1
fi

# 2) Create .env (with generated secrets) on first run
if [ ! -f .env ]; then
  echo "🔐 First run — creating .env from .env.example with generated secrets…"
  cp .env.example .env
  ACCESS=$(openssl rand -base64 48 | tr -d '\n')
  REFRESH=$(openssl rand -base64 48 | tr -d '\n')
  ADMINPW=$(openssl rand -base64 15 | tr -d '\n')
  # macOS sed needs the empty '' after -i; Linux ignores it via this form
  sed_inplace() { if sed --version >/dev/null 2>&1; then sed -i "$@"; else sed -i '' "$@"; fi; }
  sed_inplace "s|^JWT_ACCESS_SECRET=.*|JWT_ACCESS_SECRET=\"${ACCESS}\"|" .env
  sed_inplace "s|^JWT_REFRESH_SECRET=.*|JWT_REFRESH_SECRET=\"${REFRESH}\"|" .env
  sed_inplace "s|^SUPERADMIN_PASSWORD=.*|SUPERADMIN_PASSWORD=\"${ADMINPW}\"|" .env
  echo ""
  echo "   ✅ .env created."
  echo "   👤 Super-admin login:"
  echo "      email:    admin@aesparrow.com   (change SUPERADMIN_EMAIL in .env if you like)"
  echo "      password: ${ADMINPW}"
  echo "      (also saved in .env as SUPERADMIN_PASSWORD)"
  echo ""
fi

# 3) Build + start everything
echo "🚀 Building and starting the stack (first build takes a few minutes)…"
docker compose up --build
