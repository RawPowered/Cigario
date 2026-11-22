# Cigario Atelier V0.6 theme acceptance

## Passed in container

- `node --check` for `app.js`, `themes/engine.js` and `service-worker.js`
- Existing offline inventory ledger: 18 tests PASS
- Browser theme matrix: 4 themes × 16 screens × 320/390/430 px = **192 non-overflow view checks**
- 4 theme cards in accessible radiogroup; one checked at a time
- Live preview, saved preference, persistence upon reopening the app, cancel/revert, reset to Earth
- Verifies full inventory JSON unchanged by theme switching
- 0 uncaught page errors in headless Chromium in-memory test harness
- Marble White detail photo shows a dark graphite title plaque for legibility
- `service-worker.js` caches both new theme files
- Experimental APK zip/dex/XML/signature checks — see `qa/apk-build.log`

## Remaining hard gates

- Android installation and runtime on physical devices: NOT TESTED
- iOS PWA installation and Safari safe-area behavior: NOT TESTED
- Exact CEO reference visual pixel-match on every device: NOT CERTIFIED
- Continuous authenticated sync with MariaDB: NOT IMPLEMENTED (V0.5 initial-import contract retained)
- Real cigar catalog and band recognition: NOT IMPLEMENTED
- Production Gradle/Capacitor build and App Store qualification: NOT DONE

## Test method

The available Chromium blocks local URL navigation. The test suite therefore injects application scripts and embedded image assets into an in-memory page with a mocked localStorage, explicitly rejecting any `fetch` call. This validates UI logic and DOM geometry but is not a true hosted service-worker or device runtime test.

Screenshots: `qa/screenshots-themes/appearance_*.png`, `qa/screenshots-themes/home_*.png`, and side-by-side `theme-home-comparison.png` / `theme-collection-preview.png`.
