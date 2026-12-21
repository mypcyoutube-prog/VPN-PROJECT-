# VPN Platform Backend

Node.js + Express + PostgreSQL + Prisma. CommonJS, Node >= 20.

## Setup

```bash
cp .env.example .env
npm install
npx prisma migrate dev
npm run dev
```

First boot seeds: the first admin (from `ADMIN_SEED_EMAIL`/`ADMIN_SEED_PASSWORD`),
the VPN Gate source, Android/iOS ads configs and a singleton app config.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start API with watch mode |
| `npm start` | Start API |
| `npm run jobs:sync` | Run VPN Gate sync once |
| `npm run jobs:health` | Run server health check once |
| `npx prisma studio` | Inspect database |

The scheduler (node-cron) runs inside the API process: source syncs are checked
every minute against `syncIntervalMin`, health checks run every 10 minutes.

## Modules

Each module has `routes.js`, `controller.js`, `service.js`, `validation.js`.

- `auth` — device register/login, token refresh, admin login
- `servers` — public server list/config + admin CRUD, tier and bulk actions
- `sources` — VPN Gate source management and manual sync
- `ads-config` — per-platform AdMob IDs
- `app-config` — singleton app config + public `GET /config`
- `plans` — public plan list + admin CRUD
- `users` — admin user list and tier/expiry management
- `analytics` — connection logging + admin analytics aggregates

## notable behavior

- Free users only ever receive `FREE` servers; premium users receive all active
  servers, sorted by latency.
- Expired premium users are downgraded to `FREE` on login and on server fetch.
- Connection logs store only user/server IDs and connect/disconnect timestamps.
- VPN credentials are returned only by `GET /servers/:id/config` and are never logged.
