# Prompt to give Claude (running with terminal access on your Hostinger VPS)

Copy everything in the box below and paste it to Claude Code (or any Claude with
shell access) AFTER you have SSH'd into the fresh Ubuntu 24.04 server as root.
Fill in the 6 CAPITALISED values first.

---

You are my DevOps engineer. Deploy my app to production on this Ubuntu 24.04 Hostinger VPS.
Run one step at a time, show me the output, and stop and tell me if anything fails — do not
continue past an error. Explain each step in one plain sentence before running it.

My details:
- GitHub repo (private): https://github.com/YOURNAME/aesparrow.git
- GitHub username: YOURNAME
- GitHub token (for cloning the private repo): ghp_YOUR_TOKEN
- Domain (canonical, with www): https://www.aesparrow.com
- Admin email: admin@aesparrow.com
- Admin password to set: A_STRONG_PASSWORD_I_CHOOSE

Do this in order:
1. Update Ubuntu, create a non-root `deploy` user with sudo, add a 4 GB swap file, and enable
   the UFW firewall allowing only ports 22, 80, 443. Install fail2ban.
2. Install Docker Engine + the Docker Compose plugin. Verify with `docker --version` and
   `docker compose version`.
3. Clone my repo into `/home/deploy/aesparrow` using my token, then `cd` into it.
   (The project already contains docker-compose.yml, docker-compose.prod.yml, docker/nginx/prod,
   .env.production.example, docs/DEPLOY.md, and scripts/.)
4. Copy `.env.production.example` to `.env`. Then help me fill EVERY placeholder:
   generate strong secrets with `openssl rand -base64 48` for the JWT + DB password,
   set NEXT_PUBLIC_SITE_URL=https://www.aesparrow.com, NEXT_PUBLIC_API_URL=https://www.aesparrow.com/api/v1,
   CORS_ORIGINS=https://www.aesparrow.com,https://aesparrow.com, COOKIE_SECURE=true,
   COOKIE_DOMAIN=aesparrow.com, PRISMA_STRATEGY=push (first launch), RUN_SEED=false,
   SUPERADMIN_EMAIL/SUPERADMIN_PASSWORD to the values above, plus my SMTP and reCAPTCHA keys
   (ask me for those). Show me the final .env (mask secrets) before continuing.
5. Issue Let's Encrypt SSL certificates for BOTH aesparrow.com and www.aesparrow.com using
   certbot standalone (temporarily stop anything on port 80 first), then copy fullchain.pem
   and privkey.pem into `docker/nginx/certs/`.
6. Build and start the production stack:
   `docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build`.
   Wait for health, then run `docker compose ps` and show me the status of every service.
7. Seed the content once: `docker compose exec backend pnpm db:seed`.
8. Verify: `curl -k https://www.aesparrow.com/api/v1/health` returns 200; the homepage loads over
   HTTPS; and `https://www.aesparrow.com/admin/login` works with my admin credentials.
9. Set up automatic SSL renewal (cron) and a nightly PostgreSQL backup cron using
   `scripts/backup.sh`. Confirm both cron entries exist.
10. Run `./scripts/predeploy-check.sh` if present and show me the PASS/FAIL summary.

At the end, give me a short checklist of what passed, anything that still needs my attention,
and the exact commands to (a) update the site later and (b) restore from a backup.

If the backend container ever restarts or errors, immediately run `docker compose logs backend`
and diagnose the root cause before doing anything else.

---

Notes for you (the human), not part of the prompt:
- Steps 4 (secrets) and 5 (SSL) are where you'll be asked for input — have your reCAPTCHA keys,
  SMTP (Gmail app) password, and a strong admin password ready.
- If Claude reports the backend can't find tables, tell it to confirm PRISMA_STRATEGY=push in .env
  and re-run step 6 — the schema (including the new MFA columns) is created on boot.
