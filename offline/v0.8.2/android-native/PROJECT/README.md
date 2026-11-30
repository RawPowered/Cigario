# Cigario Atelier V0.8.4 — Grand Humidor Live Study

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
4. Debug APK output: `APK-OUTPUT/Cigario-Atelier-0.8.4-84-debug.apk`.
5. `CONNECTED-TEST.cmd` can install to an attached test phone with USB debugging. Back up existing `.cigario` records before changing debug installs.

## Validation and limitations

See `docs/V083_LIVE_CABINET.md` for controls, regression tests, device checks and the outstanding 3D asset gates. The prior `docs/V082_GRAND_HUMIDOR_SPEC.md` remains the quality target, not an assertion that the finished scene has passed.
## V0.8.4 additions
- Architectural cabinet detailing: fluted cedar, crown/bead molding, brass cabinet joinery, glazed door rails and hinge barrels, unbranded box faces and an illustrative instrument bezel.
- Independently illuminated decorative shelf focus (upper/middle/lower), plus independent and combined door controls.
- Preserve camera and door state across finish changes and route re-renders.
- Display actual inventory location counts separately; tap to filter the local collection without touching stock.
- See `docs/V084_GALLERY_REFINEMENT.md` for quality gates.
