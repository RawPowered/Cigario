# Cigario Atelier V0.8.2 — Grand Humidor Studio (Quality-First)

## Why this build is different
The existing CSS 3D box was not acceptable as a luxury cabinet. V0.8.2 does not rename that placeholder a finished 3D release. It **removes the inexpensive mock cabinet from the default humidor presentation**, preserves the collection ledger, and replaces the visual entry point with four artwork-approved static references clearly marked as *not interactive 3D*. Meanwhile the app receives functional local presentation controls and a strict GLB certification pipeline.

## Delivered
- Grand Humidor Studio accessible through My Humidor and This Installation.
- Earth/Oak, Leather Black, Marble White and Tobacco Leather Brown cabinet concept previews derived from the three approved renders.
- Offline cabinet preferences: body, glass, metal trim, lighting, shelves, cover mode, wrapper tone, band treatment.
- Private user cover photo chosen from phone files; locally resized/optimized and never transmitted.
- Portable `.cigario` backups now include all presentation settings and local cover photos; encrypted backups remain supported; V0.8.1 backups remain readable.
- Model asset preflight script and sourcing/rig contract. Real 3D remains **blocked until the GLB, visual fidelity and real-device performance pass**.
- No changes to inventory math, journaling, multi-humidor provenance, app identity, or network permissions.

## Not claimed
- Actual photorealistic Three.js/glTF cabinet renderer: **NOT IMPLEMENTED** in this release.
- Working swinging glass doors, shelf picking, lid animation, RH sensors: **NOT IMPLEMENTED**.
- Camera launch from inside native Android WebView: not shipped; choose a photo taken with the phone's camera instead.
- Real Android compilation, GPU FPS or battery measurements: pending device testing.

## Build
Use the complete Windows Build Kit and run `BUILD-APP.cmd` on your Windows machine. Same debug app ID as V0.8.1; expected output `APK-OUTPUT/Cigario-Atelier-0.8.2-82-debug.apk` if the build succeeds.

## Source and acceptance
`docs/V082_GRAND_HUMIDOR_SPEC.md` covers the free CC0 model candidates, PBR materials, licensing, scene hierarchy and manual approval requirements. Run `ASSET-QUALITY-GATE.cmd candidate.glb provenance.json` on any proposed derivative model; it will NOT approve visual quality on its own.
