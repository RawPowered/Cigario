# Cigario Atelier V0.8.6 — Inside the Humidor

## Experience contract

This iteration replaces the **rotating exterior cabinet inside each personal 3D Library** with a fixed-world, first-person interior renderer. Users move a constrained viewpoint among three cabinet gallery levels, select cigar boxes, enter a 20-position tray, and inspect a named cigar. The separate exterior cabinet customization Studio remains experimental and independent of the collection room.

The cigar **box** is the central collection object. Each humidor supports **30 boxes maximum, organized as 10 positions each in the upper, middle and lower gallery**, and each box has exactly **20 physical cigar positions**, yielding a ceiling of **600 individually displayed cigars per humidor**. This is a visual placement limit, **not an inventory limit**. Additional recorded stock remains in the normal library as unplaced until a slot is freed.

## Invariant: one stock ledger, no invented cigar holdings

- Authoritative stock comes from `db.lots`, acquisition and stock `db.events` only. Box creation, styling, assignment, removal and cigar decoration never increase or decrease stock. A display-position change appends a zero-delta, local history event.
- New additive field: `humidor.boxes[]`. Each box stores `id`, unique `name`, `tier`, optional `style`, and exactly 20 `slots[]` entries. Occupied entries reference an existing `lotId` in the same humidor; each occupied slot accounts for one physical cigar.
- Per-lot slot assignment cannot exceed available stock, even across multiple boxes. Editing quantities, consumption and transfers run a deterministic reconciliation that releases any now-invalid display positions, with a zero-delta audit entry. The stock record remains untouched.
- No legacy `lot.location` values are guessed as box/slot references. V0.8.5 recorded shelves remain available separately for existing users. An older archive imports with zero boxes; the user explicitly creates and populates boxes.
- New fictional demo collections seed four boxes with 44 placements from exactly 44 existing demo cigars. Existing saved demos are never silently reset, and no sample holdings enter a private vault.
- Existing `.cigario` portable envelope remains compatible with the additive fields; box and cigar styles are stored in the collection, not in a separate presentation database. Old archives with no boxes import as-is.

## Interaction and accessibility

- Fixed-world WebGL scene using an inside-looking-out perspective and bounded look-pan (no object rotation / no external orbit). Camera moves to the user's selected gallery, box or cigar close-up. WebGL is drawn on demand; no continuous animation loop.
- Cabinet gallery shows **10 occupied/empty box positions per level**. Selecting `+` creates an empty default-styled box without a configuration wizard. Each box opens to a 5-column by 4-row tray, with a visible `+` button in each empty position. The DOM buttons remain functional when WebGL is unavailable.
- Tap an empty cigar position to choose an existing lot with unassigned stock; if all physical cigars are already placed, use normal Add to Inventory. The same stock quantity remains visible in 2D. Tap an occupied position to inspect the corresponding cigar and open the exact lot record and journal.
- Cigar boxes support optional wood species, hex stain color, cedar/suede/leather/velvet lining, hardware, sheen and monogram. Cigar positions support optional wrapper type, band color, ink color and personalized 40-character name. A canvas-generated texture prints the name directly onto the 3D cigar band; the list also displays accessible text.
- Every presentation choice defaults to a usable look. No one must customize anything to place or inspect a cigar. All actionable surfaces remain native DOM buttons/forms, with large mobile tap targets and screen reader labels.
- The 2D Library and existing Cabinet Studio remain accessible. Graphics failure must not hide inventory, box buttons or slot actions.

## Capacity, performance and safety gates

- 30 boxes / humidor; 20 cigar positions / box; 600 displayed positions / humidor. Invalid refs, duplicate box IDs, non-hex colors, out-of-bounds slot positions, unknown lots, and over-allocation are rejected.
- Room overview draws the box fronts and cabinetry; the active 20-slot tray and close-up are rendered **instead of** the entire 600-cigar mesh. Cigar band textures are generated locally, cached during the view, and released when leaving it. The renderer has no remote dependencies, telemetry, tobacco promotional content, extra permissions or sensors.
- WebGL1 graphics and physical Android performance have NOT been visually qualified in this environment. The first-person renderer remains an original procedural **experimental geometry study**, not the final photorealistic GLB/PBR cabinet. Native Android graphics, context-loss recovery, text legibility, FPS/thermal data, and high-end art approval remain explicit release gates.

## Automated validation

From `PROJECT/` run:

```text
node qa/test_first_person_v086.cjs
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

Manual QA: fresh personal → add one real lot → enter 3D → create box → slot + → place → style box → style cigar → inspect band and open lot → consume 1 → verify place counts and audit → switch Library/3D → export/import encrypted and plaintext archives → repeat offline and with WebGL disabled. Demo and personal must remain isolated across restarts.

## Deferred features

Detailed GLB assets and baked species-specific PBR maps; drag-and-drop box/slot rearrangement; custom physical cabinet floorplans; realistic cigar diameter-dependent packing; full accessibility and GPU device qualification. None are represented as completed.