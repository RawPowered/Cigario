# Cigario Atelier 0.8.5 — Living Library

## Delivered / requirements traceability

**One collection, two views.** The standard Collection Library and 3D Library render the same device-local `db.humidors`, `db.lots` and `db.events` records. Totals come exclusively from the stock event ledger. A cabinet graphic does not create, move, or consume stock.

**Each humidor has its own library.** `humidor-room` is the primary humidor route, with Library/3D segmented controls, the active humidor's holdings, shelf-level filtering, an offline WebGL cabinet, a finish link and accessible per-shelf actions. Camera/door pose remains tied to the active humidor. The global Collection screen is a gallery of real humidor records, not a separate collection.

**Explicit placement.** Add shelves to a specific humidor, choosing upper/middle/lower *display level*. `humidor.shelves[] = { id, name, tier }` and `lot.shelfId` are additive fields on the portable v3 collection model. Old free-text `lot.location` remains untouched and new `shelfId` is NULL unless chosen explicitly. The app does not silently infer physical positions from free text. A full placement appends an audited zero-delta event; a partial placement creates a child lot and paired transfer events, preserving original lot and cost provenance. All actual shelf objects come from active lot records. 3D shows bounded grouped proxies, not exact physical spacing; exact lot actions remain in the 2D list adjacent to the cabinet.

**Sample vs personal isolation.** Fresh installation offers a clear choice: empty private collection or isolated fictional sample. Personal storage remains under `cigario-offline-v03` for backward compatibility; sample inventory uses `cigario-offline-demo-v085`. The active choice is `cigario.collection-mode.v085`. Personal Grand Humidor appearance keeps existing `cigario.grand-studio.v1`; demo appearance and cover photos are separated under `cigario.grand-studio.demo.v085`. Demo changes never write personal inventory or personal appearance. Exporting a `.cigario` backup is restricted to personal mode, while importing always targets personal mode after confirmation. No implicit merge or deletion occurs.

**Backward compatibility.** Existing installed collections with a populated v02/v03 key are treated as personal holdings and retained. Old lot IDs such as `demo-lot-1` are NOT erased or moved merely because they began in a demonstration release. A notice prompts review when old demo-ID records appear in the personal vault. Old imports acquire optional empty shelves and null shelf references, preserving location text and all historical stock events. `.cigario` v1 remains the archive envelope; the embedded collection remains version 3 with additive shelf fields.

## Important limitations

- The 3D model remains an authored WebGL study rather than a fully qualified photorealistic GLB/PBR asset. Box and cigar proxies are intentionally grouped by *recorded shelf level*, not millimeter-exact positions; this avoids implying precision the owner has not supplied.
- Existing sample catalog entries are fictional and never count as verified published products.
- No sensors, humidity readings, online sync, authentication, server calls, new permissions or store signing.
- This source iteration does not yet implement drag-and-drop inside 3D, arbitrary cabinet floor plans, or individual cigar-mesh hit-testing. Those remain later-stage capabilities after physical device tests.

## Regression gates

Run inside `PROJECT/`:

```text
node --check app/src/main/assets/web/app.js
node --check app/src/main/assets/web/experience/collection-spaces.js
node --check app/src/main/assets/web/experience/grand-live.js
node qa/test_collection_v085.cjs
node qa/test_gallery_v084.cjs
node qa/test_live_v083.cjs
node qa/test_grand_v082.cjs
node qa/test_grand_vault_v082.cjs
node qa/test_wood_finishes_v082.cjs
node qa/test_display_optin_v083.cjs
node app/src/main/assets/web/android/test_offline_logic.cjs
node app/src/main/assets/web/qa/test_backend_contract.cjs
node app/src/main/assets/web/qa/test_portable_v081.cjs
node tools/asset-gate.cjs --self-test
```

Interactive checks: age → explicit setup → Demo → Collection Library → Main Humidor → 3D → Upper shelf → cigar lot → back to room; switch personal and confirm zero sample holdings; add shelf and place partial quantity; switch modes and re-check stock/history; restore old v0.8.4 backup with ambiguous `location` and confirm it is shown as Unplaced in 3D; repeat on physical Android and with WebGL disabled.

Android release gate: Gradle debug build; real phone WebGL and reduced-motion checks; backup/import/export with device SAF; FPS, CPU/GPU thermal and 24-hour offline persistence checks. Production or store release requires signing and actual device tests.