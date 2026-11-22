# Changelog — Cigario Offline Atelier

## V0.6 — Four Atelier Collections

- Introduced four selectable finishes: **Cigario Earth**, **Cigario Leather Black**, **Cigario Marble White**, **Cigario Tobacco Leather Brown**.
- Implemented Marble White using **white, cream, brushed luxury gold, carbon-graphite dark grey** as specifically approved.
- Added an accessible, thumb-friendly **Account → Atelier Collections** picker with 2×2 live preview cards, checked states, keyboard navigation, sticky Apply action and cancel/reset paths.
- Added offline-only, schema-independent appearance storage (`cigario.appearance.theme.v1`). Pre-paint application avoids flashes on restart; meta theme-color and color scheme track the finish.
- Added theme-specific component skinning of navigation, cards, search, inventory, forms, journal, scanner, account and fixed action dock; cigar photographs remain unfiltered.
- Added a high-contrast carbon-graphite title plaque for Marble White cigar-detail photography.
- Updated service-worker caching for CSS and JS theme modules, and embedded themes in the experimental APK packaging script.
- Expanded visual/regression matrix to 4 themes × 16 views × 3 viewport widths; no horizontal overflow or JavaScript runtime errors observed in the in-memory browser harness.
- Retained V0.5 UUID mapping, offline ledger, import/export, integration readiness and future API contracts; no hosting or backend changed.

## Prior work

V0.5 established backend initial-import alignment, V0.4 refined the luxury UIX, and V0.3 established the multi-humidor inventory journal. Consult the project's history for these earlier releases.
