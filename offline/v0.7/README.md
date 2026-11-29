# Cigario Atelier V0.7 — Executive Finish

**A self-contained, four-theme mobile UI prototype.** The approved Cigario Earth identity remains the default. Leather Black, Marble White, and Tobacco Leather Brown are preserved as user-selectable finishes. The latest release refines launch, motion, iconography, local material textures and interaction feedback while keeping the V0.6 inventory and V0.5 backend-preparation contracts intact.

## What's new

- **New brand icon:** high-resolution gold-leaf emblem on deep green leather, exported as 512px PNG, 192px PWA icon, 512px maskable Android icon, 180px Apple touch icon, and lightweight WebP mark for the launch screen.
- **Branded launch plate:** an immediate pre-render branded overlay while UI scripts initialize, dismissed on the **first completed app paint**. It has no artificial minimum duration. Reduced-motion setting removes animation.
- **Navigation-only movement:** directional 170–195ms screen transitions and a 280ms restrained cigar-hero reveal. Search typing, filters, quantity steppers, and other frequent data updates are **not animated as screen transitions**.
- **Luxury materials:** five small, locally generated WebP tiles provide bespoke Earth fiber, tailored Black leather, Italian-style Marble White, Tobacco Brown leather, and brushed-gold detail; cigar photographs are never recolored.
- **Offline and fast by construction:** no remote fonts, animations, image APIs, analytics, accounts or backend calls. The added theme material tiles total under 10 KB; the branded splash mark is a 16 KB WebP. Icon PNGs are fetched as needed for installation.
- **No data migration:** local inventory key `cigario-offline-v03`, theme preference `cigario.appearance.theme.v1` and backend preparation contract `cigario.collection.v2` are unchanged.

## Demo features kept

Search and filter a fictional catalog; add acquisitions to multiple humidors; transfer lots; record stock adjustments with audit history; edit acquisition metadata; save quick or advanced journal entries; JSON backup/import and CSV export; choose among four offline-preserved themes; inspect backend readiness. Scanner recognition is not active.

## Run and test

Serve the runtime directory from a static HTTPS host for iPhone Safari PWA installation. For local development, browsers can serve it with `python -m http.server 8080`; service worker caching activates on HTTPS (and compatible local secure contexts).

```sh
node --check app.js
node --check themes/engine.js
node android/test_offline_logic.cjs
node qa/test_backend_contract.cjs
python qa/smoke_v07.py
python android/build_apk.py /tmp/Cigario-Atelier-v0.7-debug.apk
```

The APK builder is **SDK-free and experimental**: it outputs a v1 debug-signed WebView APK, not an official Android Studio/Capacitor release. Debug certificates may differ between versions and Android may require uninstalling an earlier test APK. **Export your offline inventory before uninstalling.** Device installation has not been tested here.

For iPhone, the static PWA ZIP is the free option: deploy files to a free HTTPS static site and use Safari's *Add to Home Screen*. Telegram cannot directly install an unsigned IPA. There is no signed IPA in this release.

## Backend boundary

The server schema and offline integration contract are prepared, but this test app **does not sync, upload, request credentials or contact any backend**. Real account onboarding, verified catalog import, PHP/MariaDB integration, secure iOS/Android tokens, replay/conflict resolution, and production release security remain open gates.

## Performance evidence and limits

A single-context injected-source Chromium smoke test at 430x932 rendered all four themes with no JavaScript errors, source-network requests, or horizontal overflow. The same test covered 320/390/430 widths, reduced-motion, theme-state isolation and entry navigation. One observed **synchronous navigation+theme paint trigger** took ~2.8–3.5 ms in this desktop Chromium harness; that is **not** measured iPhone or Android FPS or application startup time.

18/18 offline inventory regression tests, 30/30 integration contract checks, PHP syntax validation, and the APK static integrity/debug signature checks passed. Physical iPhone/Android device behavior, real Safari PWA cache, and pixel-perfect CEO design sign-off are unverified.

This is a fictional-catalog internal product demonstration, not a tobacco retailer or production public release.
