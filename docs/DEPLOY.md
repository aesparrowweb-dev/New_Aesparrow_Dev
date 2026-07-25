# Aesparrow — Hostinger VPS Deployment Runbook (www.aesparrow.com)

Ubuntu 24.04 LTS · Docker + Compose · Nginx · PostgreSQL · Redis · Let's Encrypt.
Canonical host: **https://www.aesparrow.com** (apex → www redirect). Every command is copy-paste ready. Run as a sudo-capable non-root user.

---

## 0. DNS (do this first, wait for propagation)
At your DNS provider, point both records at the VPS IP:
```
A   @     <VPS_IP>
A   www   <VPS_IP>
```
Check: `dig +short www.aesparrow.com` returns your IP.

## 1. Server prep
```bash
sudo apt update && sudo apt -y upgrade
sudo adduser deploy && sudo usermod -aG sudo deploy
# swap (Next build needs headroom)
sudo fallocate -l 4G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
# firewall
sudo apt -y install ufw
sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw --force enable
sudo apt -y install fail2ban
```

## 2. Docker + Compose
```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker deploy
# re-login so the group applies:
exit
# ssh back in as deploy, then verify:
docker --version && docker compose version
```

## 3. Get the code
```bash
cd ~ && git clone <YOUR_PRIVATE_REPO_URL> aesparrow && cd aesparrow
# (or upload the 'Aesparrow Code Prod' folder via SFTP and cd into it)
```

## 4. Environment
```bash
cp .env.production.example .env
nano .env
```
Fill every `<...>`. Generate each secret with `openssl rand -base64 48`. Confirm:
`NEXT_PUBLIC_SITE_URL=https://www.aesparrow.com`, `CORS_ORIGINS=https://www.aesparrow.com,https://aesparrow.com`,
`COOKIE_SECURE=true`, `COOKIE_DOMAIN=aesparrow.com`, real `SMTP_*`, `RECAPTCHA_*`, `JWT_*`, DB creds.
Decide the schema strategy:
- First launch (fast): keep `PRISMA_STRATEGY=push` (documented temporary approach).
- Proper (recommended soon): on a dev machine run `pnpm --filter @aesparrow/backend prisma migrate dev --name init`, commit `apps/backend/prisma/migrations/`, then set `PRISMA_STRATEGY=deploy`.

## 5. SSL certificates (both domains)
```bash
sudo apt -y install certbot
# free port 80 briefly for standalone validation
docker compose -f docker-compose.yml -f docker-compose.prod.yml stop nginx 2>/dev/null || true
sudo certbot certonly --standalone -d aesparrow.com -d www.aesparrow.com \
  --agree-tos -m admin@aesparrow.com --no-eff-email
# copy certs where the nginx container expects them
mkdir -p docker/nginx/certs
sudo cp /etc/letsencrypt/live/aesparrow.com/fullchain.pem docker/nginx/certs/fullchain.pem
sudo cp /etc/letsencrypt/live/aesparrow.com/privkey.pem   docker/nginx/certs/privkey.pem
sudo chown $USER:$USER docker/nginx/certs/*.pem
```

## 6. First deployment
```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker compose ps                    # postgres/redis/backend/frontend healthy, nginx up
docker compose logs -f backend       # expect "Nest application successfully started"; Ctrl-C
curl -k https://www.aesparrow.com/api/v1/health   # expect 200
```
Startup order is enforced automatically: **postgres → redis → backend (healthy) → frontend (healthy) → nginx**.

## 7. Seed content once (prod does NOT auto-seed)
```bash
docker compose exec backend pnpm db:seed
# a working super admin is always ensured on boot from SUPERADMIN_* in .env
```
Visit https://www.aesparrow.com and https://www.aesparrow.com/admin/login.

## 8. Certificate auto-renewal
```bash
# renew twice daily; copy fresh certs in and reload nginx
sudo tee /etc/cron.d/aesparrow-certbot >/dev/null <<'CRON'
0 3,15 * * * root certbot renew --quiet --deploy-hook "cp /etc/letsencrypt/live/aesparrow.com/fullchain.pem /home/deploy/aesparrow/docker/nginx/certs/fullchain.pem && cp /etc/letsencrypt/live/aesparrow.com/privkey.pem /home/deploy/aesparrow/docker/nginx/certs/privkey.pem && cd /home/deploy/aesparrow && docker compose -f docker-compose.yml -f docker-compose.prod.yml exec -T nginx nginx -s reload"
CRON
```

## 9. Upgrades (redeploy new code)
```bash
cd ~/aesparrow && git pull
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker image prune -f
```

## 10. Rollback
```bash
cd ~/aesparrow
git log --oneline -n 5
git checkout <previous_good_commit>
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

## 11. Backups (PostgreSQL nightly + Redis persistence)
```bash
mkdir -p ~/backups
# nightly pg_dump at 02:00, keep 14 days
crontab -e   # add:
0 2 * * * cd /home/deploy/aesparrow && docker compose exec -T postgres pg_dump -U aesparrow aesparrow | gzip > /home/deploy/backups/db-$(date +\%F).sql.gz && find /home/deploy/backups -name 'db-*.sql.gz' -mtime +14 -delete
```
Redis persistence (AOF/RDB) is on via its volume; uploaded media persists in the `uploads` volume. Also enable weekly VPS snapshots in hPanel.

## 12. Restore
```bash
gunzip -c ~/backups/db-YYYY-MM-DD.sql.gz | docker compose exec -T postgres psql -U aesparrow -d aesparrow
docker compose restart backend
```

## 13. Log rotation
Docker's json-file logs can grow. Add global caps:
```bash
sudo tee /etc/docker/daemon.json >/dev/null <<'JSON'
{ "log-driver": "json-file", "log-opts": { "max-size": "10m", "max-file": "5" } }
JSON
sudo systemctl restart docker
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## 14. Health & ops
- Health endpoint: `https://www.aesparrow.com/api/v1/health`
- Container status: `docker compose ps` · logs: `docker compose logs -f <service>`
- Restart one: `docker compose restart backend` · stop all: `docker compose down`
- All services use `restart: unless-stopped`, so they survive reboots.

## Open ports / firewall
Inbound: **22 (SSH), 80 (HTTP→HTTPS), 443 (HTTPS)**. Postgres/Redis are NOT published in prod (internal Docker network only).
