# Cigario Atelier V0.8.7 — Grand Humidor Live Study

Self-contained offline Windows/Android Gradle build kit with a protected 2D collection and an optional interactive WebGL cabinet study.

## Delivered

- All V0.8.2 Grand Humidor features: eight bundled wood species previews, stain/grain/sheen/hardware controls, per-humidor appearance profiles, private cover photos and portable `.cigario` vault (optional encrypted backup).
- Approved photorealistic concept artwork is still the first/default studio view.
- Optional live WebGL cabinet geometry: independently hinged glass doors, 19 low-cost mesh groups, touch orbit/pinch zoom, keyboard arrows, responsive materials and graphics-failure fallback.
- Physical device performance, final detailed GLB/PBR approval and store signing remain **unverified**. Do not call this a photorealistic production model.
- No account, Cigario server, database, network permission, remote libraries, sensors, purchases or tobacco affiliate links.

## Windows build

1. Extract the full ZIP (including `source.zip`, `source-manifest.json`, `PROJECT/`, and the `.cmd` scripts).
2. Install Android Studio / SDK platform 35, JDK 17+, and Node.js to execute source tests.
3. Double-click `BUILD-APP.cmd`; the builder validates the source hashes and runs Gradle.
4. Debug APK output: `APK-OUTPUT/Cigario-Atelier-0.8.7-87-debug.apk`.
5. `CONNECTED-TEST.cmd` can install to an attached test phone with USB debugging. Back up existing `.cigario` records before changing debug installs.

## Validation and limitations

See `docs/V083_LIVE_CABINET.md` for controls, regression tests, device checks and the outstanding 3D asset gates. The prior `docs/V082_GRAND_HUMIDOR_SPEC.md` remains the quality target, not an assertion that the finished scene has passed.
## V0.8.5 additions
- Architectural cabinet detailing: fluted cedar, crown/bead molding, brass cabinet joinery, glazed door rails and hinge barrels, unbranded box faces and an illustrative instrument bezel.
- Independently illuminated decorative shelf focus (upper/middle/lower), plus independent and combined door controls.
- Preserve camera and door state across finish changes and route re-renders.
- Display actual inventory location counts separately; tap to filter the local collection without touching stock.
- See `docs/V084_GALLERY_REFINEMENT.md` for quality gates.

## V0.8.7 — Unified Library (new)

- My Collection now offers the normal Library and a gallery of 3D humidor entrances.
- Opening a humidor creates one dedicated room with its own holdings, shelf setup, finish and 2D/3D switch. No separate inventory is created for 3D.
- 3D uses bounded stock-driven boxes/cigar proxies mapped to explicitly assigned shelf levels. All record actions open the authoritative lot.
- Empty private vault and isolated fictional sample vault are separate on fresh setup. Existing 0.8.4 records are never erased automatically.
- See `docs/V085_LIVING_LIBRARY.md` for full state, migration and device gates.

## V0.8.7 — First-person cigar box library

The selected humidor 3D Library no longer rotates the exterior cabinet. You look into a fixed interior gallery, select one of up to 30 individual cigar boxes (10 per gallery level), and inspect the 20 positions within each box. Each empty slot shows a clickable +, backed only by actual local stock. Boxes and cigar bands have optional custom finishes and names; slot labels appear on the 3D model. The stock ledger and normal 2D Library remain authoritative and function offline. The existing external Grand Studio is distinct and still experimental. See `docs/V086_FIRST_PERSON_BOX_LIBRARY.md` for capacity limits, demo isolation, backup compatibility and device release gates.
## V0.8.7 Immersive Showcase

The 3D library now enters a viewport-filling first-person humidor with native Android immersive bars, always-visible return-to-library, eased shelf gaze, nine original offline luxury material textures and a velvet/marble/felt/plush slot tray. A separate local graphics-quality control caps resolution for battery. Old inventory, box styling and portable archives are unchanged. See `docs/V087_IMMERSIVE_SHOWCASE.md` for scope, Android/manual gates and QA limitations.
## V0.8.8 Grand Vault World

The WebGL scene now renders an actual architectural room surrounding the stock-backed box bays. Four original offline material WebPs, world-projected 3D shelf action markers, responsive fullscreen layout and camera controls replace the former black backdrop. Run `node qa/test_vault_world_v088.cjs` and see `docs/V088_GRAND_VAULT_WORLD.md`. This is a functional scene repair, **not** photorealistic AAA qualification; mobile visual/thermal validation remains open.
