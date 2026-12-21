# Security & Compliance Checklist

- [x] Secrets only in `.env` (`.env.example` has placeholders); env validated with Zod at boot.
- [x] JWT access (15m) + refresh (30d) with separate secrets; refresh reloads role/tier from DB.
- [x] bcrypt (12 rounds) for admin passwords; generic 401 on failed admin login.
- [x] helmet, CORS origin whitelist, rate limits on API and auth endpoints.
- [x] Centralized error handler; production hides 500 error details.
- [x] No browsing activity stored; connection logs keep only IDs + timestamps.
- [x] VPN credentials are never logged (logger warns against secrets in meta).
- [x] Premium expiry enforced on login and server fetch; expired users downgrade to FREE.
- [x] Admin routes require `authenticate` + `adminOnly`.

## Must be done before production release

- [ ] Add server-side IAP receipt verification; do not grant premium locally.
- [ ] Use official VPN Gate `.ovpn` profiles with certificates, or own servers.
- [ ] Link native Google UMP module for consent; test ad IDs only in debug.
- [ ] Register a `NativeAdFactory` if native ads are enabled.
- [ ] HTTPS everywhere (Nginx + Let's Encrypt); no plain HTTP in release builds.
- [ ] Change the seeded admin password; remove `ADMIN_SEED_*` after first boot.
- [ ] Run `flutter analyze`, `npm run lint`, backend tests and a security audit
      (`npm audit`) in CI before shipping.
