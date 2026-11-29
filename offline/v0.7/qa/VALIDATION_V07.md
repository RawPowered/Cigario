# V0.7 Executive Finish — Qualification record

**What passed**

- `node --check app.js`, `themes/engine.js`, `integration/contract.js`: syntax checks passed.
- `node android/test_offline_logic.cjs`: **18 of 18** inventory tests passed.
- `node qa/test_backend_contract.cjs`: **30 assertions** passed.
- `php -l backend/public_html/api/v2/index.php`: passed.
- Chromium injected-source `qa/smoke_v07.py`: four themes rendered at **430x932**, no horizontal overflow or JavaScript errors. Dynamic viewport checks at **320, 390, 430** CSS pixels passed. Inventory unchanged by switching themes. Reduced-motion disables screen animation.
- In the injected Chromium harness, observed synchronous theme-preview + route render operations were between **2.8 ms and 3.5 ms** on that host. This is not real-device frame-time, paint or launch measurement.
- Experimental SDK-free Android package: static archive checks, DEX/manifest checks and Java `jarsigner -verify` passed; no INTERNET permission included.

**Known limitations / gates**

- Localhost/browser navigation is blocked by the container administrator; the visual harness injects the exact scripts/styles and embeds local images as data URLs. It cannot validate actual HTTP/service-worker runtime behavior or installation.
- Physical iPhone 15 Pro Max and Android device screenshots, safe areas, GPU motion, battery performance, and installed PWA use remain unverified.
- Browser interaction automation with repeated multi-view/theme reloads stalled under this sandbox; the bounded visual smoke and independent inventory/integration suites passed. Do not represent the stalled suite as a product pass.
- The experimental APK is v1 debug-signed and not a Play-distributable package. This release does not include an IPA.
- The public production React/Capacitor app still requires consolidation with the standalone offline test shell; backend rollout and account security are not enabled.

**Acceptance for real-device qualification**

- Run on iPhone 15 Pro Max Safari Home Screen and Android: cold launch, four theme changes, image loading, navigation, thumb reach, status bar, reduced motion, storage persistence, offline relaunch and export/import.
- Capture side-by-side screenshots against approved concept in Earth, and review all 4 theme screens at full brightness and large-text settings.
- Measure time-to-interactive on low-end Android, memory, scroll 60fps/120Hz where supported, battery and interruption behavior.
- Build the native app using official Android SDK/Xcode toolchains with managed release signing before public distribution.
