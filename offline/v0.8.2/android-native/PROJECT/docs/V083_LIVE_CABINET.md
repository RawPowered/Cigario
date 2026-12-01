# Cigario Atelier v0.8.3 — Interactive Grand Humidor Study

**Release category:** experimental, offline Android WebView build. The new view is opt-in; the approved static concept and all 2D inventory screens remain authoritative.

## Changes

- Grand Humidor Studio now has **Approved Concept** and **Interactive 3D** tabs. A fresh installation opens the approved concept by default. The opt-in preference survives application restarts; `Appearance & Reading` can disable it again.
- New standalone, offline **WebGL 1.0 scene** with 19 merged mesh groups / 1,860 triangles; no CDN, Three.js dependency, GLB download, telemetry or network permissions.
- Hand-constructed cabinet geometry with separate articulated left/right glass doors, framed glass, brass handles, three illuminated shelves, decorative cigar trays, sample cigars and illustrative climate hardware.
- Bounded pointer orbit, keyboard arrows, mouse wheel and two-finger pinch zoom; two independent door controls and reset. Stop the animation loop while idle and free GPU buffers on route change.
- Dynamic scene appearance updates for wood species, stain, grain intensity, sheen, gold/brass/graphite hardware, ambient light, glass tint and wrapper palette.
- The scene is *decorative*: cigar meshes do not claim to show the precise stock or SKU, and the gauge is not a live temperature/humidity reading. Actual local stock count is displayed separately.
- A graphics-disabled device shows the approved concept art, rather than a broken or low-quality box. No inventory records are modified by 3D controls.
- Legacy `.cigario` imports/exports and AES-GCM passphrase backup remain unchanged.

## Distinctions and open gates

This is a true interactive geometry demonstration, **not an approved photorealistic GLB**, not a commissioned asset, and not production-certified. It uses locally bundled procedural grain SVGs and lightweight WebGL material lighting rather than verified normal-mapped PBR or physical transmission. The V0.8.2 `asset-gate.cjs` remains the authority for a future GLB candidate, followed by manual visual approval and device tests.

Not yet complete: physical-device 3D performance qualification, device screenshot comparisons with the approved concepts, glTF/GLB node hierarchy and rig, high-detail wooden furniture geometry, photoreal normals/reflections, sensor integrations, accessible shelf hit targets tied to real inventory, and separately licensed manufacturer images.

## Validation

Run from `PROJECT/`:

```
node qa/test_grand_v082.cjs
node qa/test_grand_vault_v082.cjs
node qa/test_wood_finishes_v082.cjs
node qa/test_live_v083.cjs
node qa/test_display_optin_v083.cjs
node app/src/main/assets/web/qa/test_portable_v081.cjs
node app/src/main/assets/web/android/test_offline_logic.cjs
node tools/asset-gate.cjs --self-test
```

### Required physical QA

1. Back up existing data with `.cigario` before installation. Preserve release-signing key consistency or install to a test device; never uninstall a valuable installation without a verified backup.
2. Start offline; confirm concept shows and inventory/journal are editable without 3D.
3. In Studio opt into the Interactive 3D mode. Verify the scene renders on phone (not only a desktop GPU). Confirm both glass doors hinge independently and controls have a meaningful label.
4. Orbit with finger and keyboard, pinch in/out, reset, and adjust all eight wood species, stains, glass, metal and light. Check no scroll trapping away from viewer.
5. Enable reduced motion; ensure door buttons change state without animation. Turn 3D back off via Appearance & Reading; inspect immediate 2D fallback.
6. Force graphics loss / restricted WebGL; confirm concept image appears with a clear message. Verify no app crash or data changes.
7. Repeatedly navigate in/out of Studio 30 times. Watch GPU memory, frame pacing, thermal throttling and battery draw; obtain 390×844 and 430×932 screenshots.
8. Export unencrypted and encrypted `.cigario`, restore on a clean install, confirm per-humidor finish profiles and every cigar history/review remains correct.

**Promotion:** Keep draft until hardware results, visual comparison and user sign-off. No production deployment or app-store release is authorized by passing Node tests alone.