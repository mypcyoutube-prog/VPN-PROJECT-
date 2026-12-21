# VPN Admin Panel

React + Vite + JavaScript + Tailwind CSS + Shadcn UI + Redux Toolkit + React Router + axios. Lint with oxlint.

## Setup

```bash
npm install
npm run dev      # http://localhost:5173, proxies /api to localhost:5000
npm run build    # production build in dist/
npm run lint
```

The Vite dev proxy assumes the backend runs on port 5000. For production, serve
`dist/` from Nginx and proxy `/api` to the backend (see `DEPLOYMENT.md`).

## Structure

- `src/Redux/` — store and slices (auth, servers, sources, ads config, users, plans)
- `src/services/` — axios instance with auth/401 interceptors + one file per module
- `src/components/Layouts/` — auth layout/login and dashboard layout with all pages
- `src/components/ui/` — shadcn components
- `src/components/common/` — ProtectedRoute, DataTable, ConfirmDialog, StatCard

App Config and Analytics pages use local state + services directly; all other
pages use the Redux slices.

Login uses the admin seeded by the backend (`.env` `ADMIN_SEED_*`).
