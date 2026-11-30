# Cigario Atelier V0.8.2 — Grand Humidor, Quality-Gated Foundation

**Date:** 2026-11-29 | **Release type:** Offline, local-only Android UX + asset qualification | **Actual animated 3D mesh:** **NOT SHIPPED**

## Executive objective

Do not degrade the CEO-approved Cigario experience with a boxy placeholder. The three user-approved concept images in this build define the visual target: full-size oak/varnished wood exhibition cabinet, two hinged framed glass doors, brass hardware, glass reflections, a visible gold humidifier/thermometer, warm shelf spotlights, individual cigar rests, photograph/box-face/cigar presentation, and four completely differentiated material finishes.

The existing CSS 3D box was correctly judged inadequate for this next release. V0.8.2 deliberately replaces its default presentation with a **clearly labeled noninteractive visual target** and a fully functional offline presentation studio. It does not call the still renders actual 3D. A glTF scene can only be promoted once its rig, physically based materials, rendering and real-device interactions pass the gates below. The original inventory, journal, offline vault and 2D presentation remain available.

## Delivered in V0.8.2

- Grand Humidor Studio under My Humidor and This Installation.
- 4 art-directed cabinet variants: Oak & Forest, Obsidian Club, Marble Gallery, Cognac Reserve. Reference posters are derived from the user-approved generated concept images, not licensed external model assets.
- Customizable glass finish, hardware, light temperature, shelf layout, cigar cover style, wrapper palette, and band treatment. Each choice persists immediately with no backend.
- Capture or import a user cigar cover photo. The image is downscaled locally (max dimension 580px, WebP quality 0.72), never uploaded.
- Versioned local presentation contract, explicit JSON/Cigario archive validation, backward compatible restore, optional AES-GCM password protection inherited from v0.8.1.
- No telemetry, networking, model downloading or cloud account.
- Offline asset quality gate via `tools/asset-gate.cjs`: no future GLB is auto-approved by technical checks alone.

## Source candidates evaluated (NOT automatically included)

1. **Innerscene: Tall glazed book cabinet, two doors and cornice** — https://www.innerscene.com/tools/library/3d-parts/tall-glazed-book-cabinet-2-doors-and-cornice-f57b8149 — original CC0 GLB, about 552 KB, real-world dimensions ~1.16×0.77×2.02 m. Strong glass-front cabinet *starting point*, but its books, door rigs and hardware need actual review/reworking. DO NOT drop it unchanged into Cigario.
2. **Innerscene: Home bar cabinet with fold-out top** — https://www.innerscene.com/tools/library/3d-parts/home-bar-cabinet-with-fold-out-top-9d910548 — CC0 GLB about 2.8 MB, opened door/shelf reference, but form factor is less faithful to the concept. Evaluate only as secondary donor geometry.
3. **Poly Haven Oak Veneer 01** — https://polyhaven.com/a/oak_veneer_01 — CC0 photographed wood with diffuse/normal/roughness/AO. Use 1K/2K optimized PBR maps; never bundle 8K/16K mobile maps.
4. **Poly Haven Oak Veneer 05** — https://polyhaven.com/a/oak_veneer_05 — CC0 fine brown oak grain, potential dark or tobacco cabinet panels.
5. **Poly Haven Wooden Studio 01 HDRI** — https://polyhaven.com/a/wooden_studio_01 — CC0 warm key-light environment. Convert to a mobile-friendly baked reflection/probe; don't ship a giant unclipped HDRI.
6. **ambientCG Wood020** — https://ambientcg.com/view?id=Wood020 — CC0 dark fine wood PBR; backup donor finish.
7. **three.js** — https://github.com/mrdoob/three.js — MIT renderer/toolkit, preferred for independently hinged doors, cabinet animations, custom shelves, presentation interactions.
8. **Khronos glTF Validator** — https://github.com/KhronosGroup/glTF-Validator — schema compliance for actual GLB once acquired.
9. **glTF Transform** — https://gltf-transform.dev/ — glTF inspection/optimization, geometry and texture compression where supported.

**Licensing policy:** record original creator, original model URL, license, source bytes SHA256, and transformations before bundling. Free does not automatically mean commercial redistribution rights. Use stock photos/bands only with rights. Avoid reusing manufacturer logos without permission. No third-party model binary is included in V0.8.2 because no complete premium candidate has yet passed asset intake.

## Mandatory scene hierarchy (canonical glTF node names)

```
CabinetScene
  cabinet_body
  door_left_pivot (hinge at true outer edge, not center)
    glass_left
    left_door_frame
    left_handle / left_hinge_top / left_hinge_bottom
  door_right_pivot
    glass_right
    right_door_frame
    right_handle / right_hinge_top / right_hinge_bottom
  shelf_top
  shelf_middle
  shelf_bottom
  cigar_tray
  box_lid (individual named lid instances for reveal)
  humidifier_control (legible RH/°F face, data-driven values only)
  cigar_body (instanced / grouped; wrapper and band geometry)
```

Materials must include `wood_*` normal-mapped PBR, metallic `brass_*` or `gold_*`, transmissive `glass_*`, polished inlays, and rough tobacco/cedar. Do not use pure CSS textures as final mesh materials.

## Hard release gates

| Gate | Requirement | Current |
|---|---|---|
| Legal provenance | Source rights and SHA256 pinned, author named | **OPEN — no model** |
| Scene integrity | glTF2, embedded assets only, correctly named/pivoted doors and individually selectable shelves/lids | **OPEN** |
| Photorealistic materials | PBR oak/walnut grain, realistic glass/transmission and reflections, metal micro-roughness | **OPEN** |
| Product detailing | Accurate interior humidifier, RH/°F display, gallery trays, individual cigar rests and bands | **OPEN** |
| Motion | Hinged doors swing correctly with smooth curves; no intersection; accessible focus and 2D fallback | **OPEN** |
| Asset budget | <=12 MB GLB, <=90k triangles, <=65 draw calls, <=20 embedded texture maps | **PROPOSED thresholds** |
| Real device | Repeatable 50+ FPS median, no sustained <40 FPS, <350 ms input-to-first-response on target Android; 30-sec navigation stress | **OPEN** |
| Offline | Entire scene, libraries, images shipped; zero runtime network calls | **DESIGN GATE** |
| Visual approval | Four materials compared side-by-side with 3 concept images; verify multiple angles/doors shut/open/lids | **OPEN** |

**Performance numbers are proposed thresholds, not measured guarantees.** For weaker devices, skip dynamic glass refraction and use baked reflections; if quality falls below gate, show a static high-grade poster or 2D view rather than downgrading to cheap 3D.

## Approved interactions for actual qualifying model

- Entry: poster first while model loads locally, then crossfade once GPU resources are ready; no fake fixed waiting spinner.
- Camera: one-finger orbit limited to ±45° yaw, limited elevation, pinch zoom with bounds; reset button.
- Doors: independently rotate about true physical hinge pivots; close before fast camera motion when necessary.
- Shelves: selectable hitboxes with accessible equivalent DOM buttons for selecting inventory locations.
- Lids: each box lid has valid pivot and animation state, cannot clip through neighboring lids.
- Cigars: user-cover photo in decorative holder, box-face art, or premium stock cigar mesh with customizable wrapper/band; never falsely claim it represents the precise SKU.
- Humidifier: local **illustrative** RH/temp value clearly separated from a sensor reading. Actual climate sensors are not connected.
- Theme: cabinet material swaps, glass tint, ambient/reflection/exposure and metallic hardware vary together.
- Disable 3D: same stock/inventory records visible in 2D with zero delay or data mutation.

## Windows developer path

1. Download the chosen CC0 cabinet GLB *manually* and inspect it with Blender or glTF viewer. Keep its original license/author/provenance.
2. Rig glass doors and lid pivots, remove unrelated content, prepare UVs, replace wood with properly licensed PBR.
3. Optimize to mobile GLB; name scene nodes per contract and provide `model-provenance.json` with actual SHA256.
4. Run `ASSET-QUALITY-GATE.cmd path\to\GrandHumidor.glb path\to\model-provenance.json`. It rejects incomplete models.
5. Inspect full-quality screenshots at 390×844 and 430×932; compare with original reference and collect CEO approval. Then run real-device GPU/interaction tests.
6. Only after all gates are green, vendor the model + renderer into the **next** official Android/iPhone build.

## Release scope boundary

`V0.8.2` is a safe **Grand Humidor customization + asset-qualification foundation**. It is intentionally **not** the finished playable 3D Grand Humidor. No online accounts, paid services, sales links or source-unverified cigar product entries.
