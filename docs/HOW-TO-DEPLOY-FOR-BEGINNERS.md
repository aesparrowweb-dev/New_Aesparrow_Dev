# Aesparrow — Beginner's Guide: GitHub + Hostinger VPS

You don't need to be technical. Follow this top to bottom. Two parts:
**A)** put the code on GitHub, **B)** host it on your Hostinger VPS.
Your project folder on your Mac is: `Aesparrow Code Prod`.

---

## PART A — Put the code on GitHub

### A1. Create a GitHub account
Go to https://github.com → **Sign up** → verify your email.

### A2. Create an access token (acts as your password for Git)
1. Click your avatar (top-right) → **Settings**.
2. Bottom-left → **Developer settings** → **Personal access tokens** → **Tokens (classic)**.
3. **Generate new token (classic)** → Note: `aesparrow`, Expiration: 90 days, check the **`repo`** box → **Generate**.
4. **Copy the token now** (starts with `ghp_...`) and paste it somewhere safe — you can't see it again.

### A3. Create an empty repository
1. Top-right **+** → **New repository**.
2. Name: `aesparrow` · **Private** · do NOT add a README/.gitignore → **Create repository**.
3. Copy the URL shown, e.g. `https://github.com/YOURNAME/aesparrow.git`.

### A4. Push your folder (using the Terminal app on your Mac)
Open **Terminal** (Cmd+Space, type "Terminal"). Then paste these **one line at a time**
(replace the folder path and repo URL with yours):

```bash
cd "/Users/rakeshkumararya411gmail.com/Claude/Other/Aesparrow code/Aesparrow Code Prod"

# safety check — this MUST say .env is ignored (so your secrets stay private):
git init
git status --porcelain | grep -E "^\?\? \.env$" && echo "WARNING: .env would be pushed — stop!" || echo "OK: .env is ignored"

git add .
git commit -m "Aesparrow production release"
git branch -M main
git remote add origin https://github.com/YOURNAME/aesparrow.git
git push -u origin main
```

When it asks for a **username**, type your GitHub username.
When it asks for a **password**, paste the **token** from step A2 (the ghp_... value). It won't show as you type — that's normal.

✅ Done — refresh your GitHub repo page and you'll see all the files. Your `.env` (with secrets) is NOT there, which is correct.

> Prefer clicking over typing? Install **GitHub Desktop** (desktop.github.com), "Add existing repository" → point it at the folder → "Publish repository" (Private). Same result.

---

## PART B — Host on Hostinger VPS

### B1. Buy the VPS
Hostinger hPanel → **VPS** → choose **KVM 2** (2 vCPU / 8 GB) → OS template **Ubuntu 24.04 (plain)** → note the **server IP** and root password.

### B2. Point your domain
In your domain's DNS settings, add two records to the VPS IP:
```
A   @     <VPS_IP>
A   www   <VPS_IP>
```

### B3. Connect to the server
In Terminal:
```bash
ssh root@<VPS_IP>
```
Type `yes`, then the root password. You're now "inside" the server.

### B4. Let Claude do the rest (recommended)
The exact server commands are long and easy to mistype. The easiest path: install a
terminal Claude on the server and hand it the prompt in
`docs/DEPLOYMENT-PROMPT-FOR-CLAUDE.md`, and it will run everything step by step.

**Or** follow the full manual command list in `docs/DEPLOY.md` (steps 1–14): server prep,
Docker install, `git clone` your repo, fill `.env`, issue SSL, `docker compose up`, seed, verify.

### B5. First-launch notes specific to this project
- **MFA database columns:** the app added 3 new columns for two-factor auth. On the VPS,
  keep `PRISMA_STRATEGY=push` in `.env` for the first launch (it creates them automatically).
- **Seed once** after the first boot: `docker compose exec backend pnpm db:seed`.
- **Login:** https://www.aesparrow.com/admin/login with the `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD` you set in `.env`.

### B6. What "done" looks like
- https://www.aesparrow.com loads with a padlock (HTTPS).
- Admin login works; submitting the contact form creates a lead in **Admin → Leads** and sends an email.
- `docker compose ps` shows every service healthy.

---

## Updating the site later
On your Mac: make changes → `git add . && git commit -m "update" && git push`.
On the VPS: `cd ~/aesparrow && git pull && docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build`.
