# VPN Platform

Three projects, one product:

- `backend/` — Node.js, Express, PostgreSQL, Prisma (public mobile API + admin API + jobs)
- `admin/` — React, Vite, Tailwind CSS, Shadcn UI, Redux Toolkit (admin panel)
- `mobile/` — Flutter (mobile app: VPN, servers, AdMob, premium, settings)

## Product flow

1. Free servers are imported automatically from the public VPN Gate CSV list.
2. The app shows AdMob ads to free users; ads config is fetched at startup.
3. Admins can add own servers as `PREMIUM` and disable the VPN Gate source at
   any time — the mobile app works without a code change.

## Quick start

```bash
# Backend
cd backend
cp .env.example .env   # fill in secrets
npm install
npx prisma migrate dev
npm run dev

# Admin panel
cd admin
npm install
npm run dev            # http://localhost:5173 (proxies /api to :5000)

# Mobile app
cd mobile
flutter pub get
flutter run --dart-define=API_BASE_URL=http://<your-ip>:5000/api/v1
```

See `DEPLOYMENT.md` for VPS / PM2 / Nginx / Play Store and `SECURITY.md` for the
security checklist.
