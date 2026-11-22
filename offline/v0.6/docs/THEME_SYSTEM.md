# Cigario Atelier — Theme system contract v1

## Architecture and scope

**Four approved choices:** `earth`, `leather-black`, `marble-white`, `tobacco-brown`.

All themes use one DOM, navigation system and data model. `themes/engine.js` validates theme IDs against a fixed allowlist. `themes/themes.css` maps each to visual tokens and material treatments. `earth` deliberately leaves the original V0.5 application palette untouched except for its new Appearance UI. Shared image assets are not recolored.

**Visual direction:**

| Theme | Main background | Raised surfaces | Metallic accent | Copy |
|---|---|---|---|---|
| Earth | `#101A15` | Forest green `#1B3223` | Burnished bronze `#C99A60` | Ivory |
| Leather Black | `#0B0C0C` | Black leather `#242322` | Champagne gold `#C6A574` | Warm ivory |
| Marble White | White/cream `#FAF8F4` / `#FFFefB` | Porcelain white, soft cream `#F3EDE3` | **Brushed luxury gold** (`#B89358` visual trim, darker `#98703B` for small text) | **Carbon graphite `#2C2E30`** |
| Tobacco Leather Brown | Espresso `#241611` | Cognac leather `#3D281F` | Copper bronze `#C98B59` | Antique parchment |

Tokens are defined in CSS under `html[data-cigario-theme="<id>"]`; semantic roles include `--base`, `--base-deep`, `--ivory`, `--gold`, `--theme-text`, `--theme-muted`, `--theme-panel`, `--theme-card`, `--theme-card-text`, `--theme-border`, `--theme-metal`, `--theme-action`, `--theme-primary`, `--theme-shell`, `--theme-welcome`, `--theme-shadow`. The white finish is a **real light theme**, with light system color-scheme and graphite controls, not inverted dark-mode imagery.

## Behavior

1. `themes/engine.js` executes in the HTML head **before CSS** and loads the stored preference.
2. The active theme ID is applied to `document.documentElement.dataset.cigarioTheme`, plus the matching `colorScheme` and `<meta name="theme-color">`.
3. Account → Atelier Collections opens a 2×2, keyboard-navigable radiogroup of preview cards; selecting one changes the active theme immediately, in memory only.
4. **Apply** persists a known theme ID under `cigario.appearance.theme.v1`, separate from `cigario-offline-v03`. Failed storage preserves the saved theme.
5. **Cancel**, navigating away from Appearance, or closing without Apply discards the unsaved preview. **Restore Earth** explicitly persists the original theme.
6. Inventory lots, stock events, and reviews are never read/written by the theme engine. Photographic band/wrapper colors remain unchanged.
7. Optional future account sync must store only a validated `themeId` under user appearance preferences. It must never form part of a stock event or initial collection import. Unrecognized IDs fall back to Earth; offline local selection remains available.

## UX and accessibility gates

- Preserve all tap-target widths, thumb-reach action dock, five-tab navigation, form flow, and catalog facts across themes.
- Keep small graphite or ivory labels readable against all surfaces; gold on Marble White is principally an **accent**, with darkened gold reserved for small labels.
- Preserve native focus outlines, keyboard arrow navigation in the theme radiogroup, screen-reader names, and reduced-motion support.
- Do not animate theme switches in ways that cause flashing or obscure input state.
- No automatic network request, login, model inference, or cloud dependency.
- Use real iPhone and Android screenshots to certify actual visual fidelity before a public release.

## Integration into maintained React/Capacitor source

The production React app remains independent. A future migration should expose the same four canonical `themeId` values, reuse semantic token names, store device defaults safely and offer optional account-scoped preference sync through an authenticated endpoint. Do not duplicate feature logic, change the data schema, or infer credentials from a visual preference. This is a frontend capability: **no MariaDB table migration is necessary for the offline prototype**.

## Known platform limitations

The APK is an SDK-free, v1 debug-signed WebView container; it is *not* production Android tooling. The PWA needs HTTPS for first installation and updates. Neither TestFlight nor a signed iOS IPA has been produced. The original design reference remains a CEO-approved goal; passing the in-memory Chromium screenshots is **not** physical-device validation.
