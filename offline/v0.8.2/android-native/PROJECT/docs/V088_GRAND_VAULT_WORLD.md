# Cigario 0.8.8 — Grand Vault World / Immersive Scene Repair

## Why this pass exists

The V0.8.7 first-person screen used a nearly black WebGL clear color with only a shallow box rack drawn in front. On wide desktop screens, the surrounding app shell was still constrained to a mobile-width card. The default-open box browser occupied a large section of the viewport; the actual scene's box interactions were disconnected from the positions drawn in 3D. These are product defects, not matters of texture preference.

## Implemented corrective work

1. **A full interior scene:** stationary walk-in vault with limestone tiled floor, warm wall materials, paneled walls, coffered ceiling, brass/plaster cabinet architecture, inlaid floor runner, recessed shelves, lighting fixtures and inset display bays. No fake user holdings are added; box geometry still comes exclusively from the local 30-box/20-slot collection model.
2. **Original offline materials:** four newly generated deterministic WebP assets — walnut wall panels, limestone, warm plaster, upholstered leather — all bundled in the APK and PWA precache, with the nine original V0.8.7 tray textures retained. Source generator: `tools/generate-vault-surfaces-v088.py` (requires Pillow and NumPy to regenerate, not at runtime).
3. **Responsive camera:** default entry aims at the middle gallery rather than a tight shot of the top shelves. Drag/pan looks around; pinch/wheel approaches and retreats. Desktop WASD sidesteps and dollies. On-screen guided movement controls support Android touch. Movement is bounded, eased and preserves the current camera when opening/closing menus.
4. **World-anchored interaction:** ten box/empty-bay buttons for the selected level are projected from the actual 3D bay coordinates. Tapping a visual empty + calls the same `makeBox` path as the regular box browser; occupied hotspots open the exact linked `box.id`. Existing 20-slot cigar tray controls remain accessible in close-up; no 3D click can invent inventory.
5. **Actual fullscreen layout:** override desktop app max-width, side borders, transform constraints, and viewport handling in Showcase Mode; the Android native full-screen bridge stays enabled and Return to Library/Android Back must restore normal bars. A collapsed box browser no longer covers the scene until requested.
6. **Rendering budget:** identical materials are batched to limit WebGL1 draw submissions. Shader uses fixed, bounded approximate warm light sources; quality tiers still limit DPR and framebuffer size; rendering stops when the camera is idle, and contexts/resources are released on exit.

## Explicit quality boundary

This work is an **immersive foundation repair**, not certified AAA graphics, ray-traced light transport, an animated character walk-through, an authored cinematic environment, or photorealistic PBR. A Nintendo/Xbox-quality production would require a dedicated scene/asset pipeline (rigged authored GLB, proper PBR material maps, HDR lighting, animation, art direction, physical device profiling), likely migrating the visual layer to a mobile-capable native 3D engine such as Godot while leaving the authoritative offline collection vault intact. Do not market source tests as a visual quality certificate.

## Automated QA

From `PROJECT`:

```
node qa/test_vault_world_v088.cjs
node qa/test_immersive_v087.cjs
node qa/test_first_person_v086.cjs
node qa/test_collection_v085.cjs
node qa/test_grand_vault_v082.cjs
node app/src/main/assets/web/android/test_offline_logic.cjs
```

The V088 test checks 30 world bays, room surfaces, camera control projection, usable 3D entry/exit, draw call batching, original texture presence, offline precache and unchanged inventory state. Legacy and new tests run in CI. Node GL mocks cannot render real GPU pixels.

## Required device qualification (Android)

- Test portrait and landscape at 360–430px equivalent widths, tablets, desktop web; verify scene occupies actual viewport and app shell does not constrain width.
- Visually compare scene fidelity on at least one low/mid and one high-spec Android phone; inspect WebGL draw, texture orientation/lighting, world hotspots alignment in every tier, and lighting without a black void.
- Test pans, pinch/scroll, D-pad, WASD, reduced motion, exits via Return to Library/Android Back, status/nav bar restoration, rapid re-entry, background/foreground, WebGL context loss and poor GPU.
- Record frame time, battery/thermal trends and memory during 10 minutes of navigating all shelves and opening 20-slot trays. Scale back quality tier or use 2D fallback if the hardware cannot sustain responsive input.
- Export .cigario before upgrade; after testing full and partial placement/transfer/consumption, restore the archive and verify stock totals and zero-delta placement history exactly match.

## Future art/engine qualification

- Authored AAA-quality world scene and movable cinematic camera with proper authored environment geometry, PBR metallic-roughness maps, contact shadows, HDRI/ambient occlusion, baked GI where appropriate, LOD and compressed textures.
- A fully integrated 3D picking system (raycast + DOM accessibility equivalents) so individual shelf/box/cigar surfaces, including empty plush slots, correspond visually and semantically to the same authoritative inventory objects.
- Performance thresholds selected from actual hardware baseline rather than claiming 60 FPS without device measurements.
