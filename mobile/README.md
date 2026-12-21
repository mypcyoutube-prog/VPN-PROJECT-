# VPN Mobile App

Flutter + Riverpod + go_router + dio + google_mobile_ads + axevpn_flutter.

## Setup

```bash
flutter pub get
flutter run --dart-define=API_BASE_URL=https://api.example.com/api/v1
```

`API_BASE_URL` must point to the backend `/api/v1`. Use `--release` builds for
store releases so debug test ad IDs are not used.

## Architecture notes

- Every feature follows data / providers / presentation layers.
- `features/vpn/vpn_service.dart` isolates the VPN plugin behind an interface.
  The adapter is verified against `axevpn_flutter` 3.1.0 (`OpenVPN` engine:
  `initialize` → `connect(config, name, username, password)` → `disconnect`).
  On iOS, pass the Network Extension values (`iosProviderBundleIdentifier`,
  `iosLocalizedDescription`, `iosGroupIdentifier`) when constructing the service.
- Ads: `AdService` initializes MobileAds once, never loads ads for premium users
  or when `adsEnabled=false`, uses Google test IDs in debug/test configs and
  respects `interstitialIntervalSec`.
- Consent: `ConsentService` calls the native Google UMP SDK through the
  `vpn_app/ump` method channel. Link the UMP native module (Kotlin/Swift) for
  consent to work on device.
- Native ads need a `NativeAdFactory` registered on the platform side.
- Localization strings live in `core/constants/app_strings.dart`; matching
  `lib/l10n/app_en.arb` and `app_bn.arb` files are included for gen-l10n.

## Before release (important)

1. Verify IAP receipts on the backend before granting premium — the current
   purchase flow grants locally after the store callback. Add a server-side
   verification endpoint and call it from `PurchaseService.onVerifiedPurchase`.
2. Set real AdMob IDs in the admin panel and real Play Console product IDs that
   match the plan IDs used in `plans_screen.dart`.
3. Replace the VPN Gate config template with official `.ovpn` profiles (with
   certificates) or use your own servers as `MANUAL` premium servers.
