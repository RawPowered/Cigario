# Cigario Atelier V0.6 — Four Luxury Themes

An **offline-first, internal Cigario prototype** with four selectable luxury material finishes and the existing V0.5 humidor, journal, portability and future-backend integration contract.

## The four Atelier Collections

| Theme ID | Product name | Visual direction |
|---|---|---|
| `earth` | Cigario Earth | **Original, default.** Midnight forest-green, warm ivory, bronze and textured cigar photography. No global color overrides to the CEO-approved V0.5 baseline. |
| `leather-black` | Cigario Leather Black | Obsidian, tailored black leather and graphite with champagne-gold metallic trim. |
| `marble-white` | Cigario Marble White | **White, cream, brushed luxury gold and carbon-graphite dark grey.** A real light theme with accessible graphite text and controls. |
| `tobacco-brown` | Cigario Tobacco Leather Brown | Espresso, warm cognac/tobacco leather, aged-cedar tones and copper-bronze. |

Access theme options via **Account → Atelier Collections → Explore**. Tap a finish to preview immediately. **Apply selected finish** saves it on the device; **Cancel preview** restores the last saved finish; **Restore Cigario Earth** returns to the original.

The preference is stored under `cigario.appearance.theme.v1` separately from the inventory key `cigario-offline-v03`. It never resets, imports, or modifies cigar lots, stock events or reviews and does not contact a server. The saved finish is applied *before first CSS paint* to avoid flashing a different theme. All four appearances use the same controls, catalog images and functional logic. Neither hero nor cigar imagery is recolored.

## Run locally

Serve the directory with any static file server to run the web/PWA build. HTTPS is required for service worker caching and Safari Home Screen installation; once cached, the application operates offline. The APK below embeds the same files, so it does not require hosting.

```bash
python -m http.server 8080
```

The currently included adult age declaration is **not** identity verification. All cigar catalog entries are fictional. Cigar-band recognition remains manual-search fallback; backend services and cloud sync are inactive.

## Packaging

```bash
node --check app.js
node --check themes/engine.js
node android/test_offline_logic.cjs
python qa/test_themes.py
python android/build_apk.py /path/to/Cigario-Atelier-Themes-v0.6-debug.apk
```

The SDK-free Android builder produces an **experimental, randomly debug-signed WebView APK**, not an official Gradle/Capacitor build. Static integrity/signature checks do not certify actual device installation. Each build may use a new certificate; **export your local inventory before uninstalling an older APK**, because uninstalling can destroy on-device data.

## Release documentation

- [`docs/THEME_SYSTEM.md`](docs/THEME_SYSTEM.md): theme rules, tokens, storage, accessibility, and React/mobile handoff
- [`qa/VALIDATION_V06.md`](qa/VALIDATION_V06.md): measured results and open gates
- [`docs/SYNC_CONTRACT.md`](docs/SYNC_CONTRACT.md): unmodified V0.5 backend import assumptions

**Production caution:** The offline vanilla-JS test shell must eventually be integrated into the maintained React/Capacitor project. Shared account theme preference persistence, iOS signing, real device approval, the live MariaDB connection, privacy controls, and catalog verification have not been completed here.
