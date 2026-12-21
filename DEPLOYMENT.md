# Deployment Guide

## VPS (backend)

1. Install Node 20+, PostgreSQL 15+, Redis (optional), Nginx.
2. Create database and user:
   ```sql
   CREATE DATABASE vpn_platform;
   CREATE USER vpn_app WITH PASSWORD 'strong-password';
   GRANT ALL PRIVILEGES ON DATABASE vpn_platform TO vpn_app;
   ```
3. Clone the repo, then:
   ```bash
   cd backend
   cp .env.example .env   # real secrets, strong JWT secrets (32+ chars)
   npm install --omit=dev
   npx prisma migrate deploy
   ```
4. Run with PM2:
   ```bash
   npm install -g pm2
   pm2 start src/server.js --name vpn-api --interpreter node
   pm2 save
   pm2 startup
   ```
5. Nginx reverse proxy with HTTPS (Let's Encrypt):
   ```nginx
   server {
       listen 443 ssl;
       server_name api.example.com;

       location / {
           proxy_pass http://127.0.0.1:5000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```
   The API must only be reachable over HTTPS in production.

## Admin panel

```bash
cd admin
npm install
npm run build
```

Serve `dist/` with Nginx on `https://admin.example.com` and proxy `/api` to the
backend. Set `CORS_ORIGIN=https://admin.example.com` in the backend `.env`.

## Mobile app (Play Store)

1. Set `API_BASE_URL` to the HTTPS backend URL via `--dart-define`.
2. Create the app in Play Console; add the AdMob app ID and ad unit IDs in the
   admin panel (real IDs, not test IDs).
3. Create IAP products in Play Console with IDs matching the plan IDs.
4. Add the UMP native module and a `NativeAdFactory` if you use native ads.
5. Complete the Play Store VPN declaration and privacy policy URL
   (admin → App Config → privacy URL).
6. Build release:
   ```bash
   flutter build appbundle --release \
     --dart-define=API_BASE_URL=https://api.example.com/api/v1
   ```

## Jobs

Sync and health checks run inside the API process via node-cron. They can also
be run standalone:

```bash
npm run jobs:sync
npm run jobs:health
```
