# Cigario Atelier V0.8.4 — Gallery Refinement

**Scope:** Opt-in WebGL geometry and navigation polish. No runtime network, backend, sensor, or catalog changes. The approved concept artwork remains default and fallback. 3D scene is not a licensed photorealistic GLB.

## Implementation

- Architectural depth: fluted cedar rear panel, stepped crown/plinth, framed doors with mullions and brass hinge barrels, unbranded display-box faces and decorative dial with a bezel. All detail is authored procedural geometry with no third-party asset download.
- Three illustrated exhibition shelves can be focused from accessible DOM controls or 1/2/3 keyboard shortcuts, with scene camera movement and enhanced shelf accent lighting. Decorative focus is deliberately not represented as an actual location assignment.
- Two independent door controls, combined Open/Close Both, Reset camera; keyboard/pointer orbit and pinch zoom preserved. Camera/doors remain where left when changing wood/stain/hardware/lighting controls.
- A separate **Recorded Storage Locations** section lists the actual local stock counts by the recorded `lot.location` label and links to the matching collection view; it does not assign stored cigars to the 3D shelf geometry.
- No new persistence fields, inventory writes, permissions, remote images or telemetry. Existing V0.8.3 `.cigario` archives stay compatible.

## Test matrix

Run from `PROJECT/`: `node qa/test_live_v083.cjs`, `node qa/test_gallery_v084.cjs`, `node qa/test_grand_v082.cjs`, `node qa/test_grand_vault_v082.cjs`, `node qa/test_wood_finishes_v082.cjs`, `node qa/test_display_optin_v083.cjs`, `node app/src/main/assets/web/android/test_offline_logic.cjs`, `node app/src/main/assets/web/qa/test_portable_v081.cjs`, and `node tools/asset-gate.cjs --self-test`.

Browser test: initial 2D, opt into 3D; use upper/middle/lower shelf focus, both doors, orbit, changing finish without losing pose, click a recorded location and inspect filtered lots, simulate loss of WebGL. Offline and reduced-motion behavior must work.

**Release gate:** Android GPU rendering, optical fidelity versus approved art, temperature, battery, actual FPS and signing tests remain open until run on physical hardware. No production GLB certification is claimed.
