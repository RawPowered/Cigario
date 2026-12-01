# Cigario Atelier V0.8.7 — Immersive Showcase Mode

## Scope

Replaces the embedded rotating- or panning-cabinet feeling in **3D Library** with a viewport-filling first-person showroom. The real collection and inventory ledger remain authoritative. This is a carefully optimized WebGL1 showroom upgrade, **not a claim of production AAA/PBR graphics**. Real-device image quality, FPS, thermal and accessibility gates remain open until they are measured.

## Interaction contract

- **Collection > Humidor > 3D** opens the current humidor directly into an immersive scene. The cabinet never rotates. Swiping/draging the canvas moves only the first-person gaze (limited yaw/pitch). Mouse wheel and pinch adjust visual distance in a bounded range.
- **Upper / Middle / Lower** navigates fixed interior zones with camera easing. Shelf and box lists remain genuine inventory UI controls, not decorative hardware.
- **Browse boxes** is a collapsible, horizontally scrollable gallery in a glass/fabric-style tray above the bottom HUD. Each rack has at most 30 boxes, ten per zone.
- Selecting a box approaches the tray of **exactly 20 physical display positions**. Slots continue to be HTML buttons for reliable touch, screen-reader, and keyboard operation; empty ones retain visible embedded `+` controls.
- **Inspect cigar** continues to open the exact recorded lot with an optional readable custom band and styling form.
- **Return to Library** is always visible in the top-left. Escape and native Android Back also restore the standard 2D library. Stock and shelf context do not change.
- Optional quality button cycles **Balanced → Showcase → Battery**, stored in a separate local UI key with a capped canvas DPR. Reduced-motion preference disables eased camera movement.

## Offline materials

Nine original deterministic 512px WebP albedo illustrations are bundled: cedar, suede, leather, velvet, felt, plush, marble, graphite, satin. The CSS slot overlay and the WebGL shader both reference these bundled assets; if WebGL cannot load a material, a safe neutral texture remains. This is directional texture shading, not calibrated physically based metallic-roughness PBR.

- Each box has an optional `lining` chosen from the new materials. Old cedar/suede/leather/velvet choices remain valid.
- The tray is displayed with edge beveling, inset shadows, microfibre/stone textures and a restrained embroidered/brass plus sign for vacant positions.
- The box's wood, stain, hardware, sheen and custom cigar-band labeling continue to use the existing V0.8.6 data model. No stock change is caused by visual styling.

## Android fullscreen

Android `CigarioHost.setImmersive(boolean)` hides status/navigation bars during the scene with transient swipe-to-reveal supported on Android 30+. The WebView spans the full available edge-to-edge viewport. Native back and the always-present 2D exit restore system bars and padding. The browser/PWA fallback uses a fixed `100dvh` overlay and does not depend on requestFullscreen or an additional Android permission.

## Safety, accessibility and performance

- No camera/gyro movement, location, network requests, analytics, or permissions added.
- Stable 2D inventory if WebGL fails; all important actions are accessible as DOM buttons.
- Shadows and anisotropic/complex PBR textures are intentionally omitted in this intermediate pass. Shading is multi-directional and single-pass to protect mobile heat/battery.
- Three graphics tiers cap device pixel ratio and drawable dimensions. No perpetual idle animation loop: redraw occurs only on movement, material load or state change.
- All existing `.cigario` backups remain compatible; optional `lining` values are additive and validated. Sample and private vaults remain separate.

## Release gates

Run from `PROJECT/`: `node qa/test_first_person_v086.cjs`, `node qa/test_immersive_v087.cjs`, `node qa/test_collection_v085.cjs` plus every existing suite. Run Android SDK 35 + Java 17 `:app:assembleDebug` in CI. Real-device checklist:

1. Confirm 3D scene occupies the whole usable screen and Android bars hide, with stable insets on notched and gesture-navigation devices.
2. Verify Back, top-left Library and Escape each return to normal library; no stuck immersive state.
3. Use one and two fingers to look/zoom; verify reduced-motion and 3 graphic quality tiers.
4. Change a box lining across all 9 materials. Confirm tactile appearance in 20 empty + slots, while stock remains unchanged.
5. Choose top/middle/bottom repeatedly, inspect actual holding and return; material textures remain present offline and no context leaks occur.
6. Run 30 repeated entry/exit cycles, test aged phone, 390x844 and 430x932 layouts and tablet/desktop widths. Log measured FPS, battery, thermal and crashes.
7. Compare before/after collection JSON, and unencrypted/encrypted `.cigario` restore, with real data safely backed up first.

**Current qualification boundary:** Node/mocked graphics regression passes do not prove visual AAA quality or real GPU performance. 3D graphics remains an experimental opt-in module until hardware QA passes.