# Grand Humidor — Wood Finish Extension (V0.8.2 branch)

## Status and limitations

Implementation branch: `feat/grand-humidor-wood-finishes-v082`. This is an offline material-preview extension to the existing V0.8.2 experimental Android WebView studio, **not** a production-approved 3D cabinet or a signed APK.

## Implemented

- Eight selectable species-inspired finishes: oak, walnut, cedar, mahogany, cherry, ebony, teak, maple.
- Local stain color palette plus browser color picker (validated six-digit hex), per-humidor saved settings.
- Adjustable grain intensity and varnish sheen in the live sample; decorative CSS blending over the bundled walnut reference grain, **not eight independently sourced photorealistic PBR textures**.
- Material selections are scoped to individual humidor IDs. Legacy global V0.8.2 settings remain readable; brand-new per-humidor profiles inherit them until overridden.
- Existing v1 studio key retained, payload carries version 2; portable .cigario backup already includes the complete presentation object.
- Per-humidor reset, separate global presentation reset, orphaned finish cleanup when an empty humidor is deleted.
- The original cabinet concept art remains explicitly labeled as static until asset gates pass.

## Testing and release restrictions

Run `node qa/test_wood_finishes_v082.cjs` plus existing `qa/test_grand_v082.cjs`, `qa/test_grand_vault_v082.cjs` and `app/src/main/assets/web/qa/test_portable_v081.cjs` from the Android PROJECT root.

Manual acceptance: customize two humidors with different wood/grain/stain/sheen; exit/reopen; export encrypted and unencrypted .cigario; restore on a clean installation; confirm colors, profiles, stock and journal survived; change system theme; test 320px and 430px phones; remove a zero-stock humidor; check airplane mode; compare samples on real Android and check color-picker WebView support.

Technical notes: Browser localStorage limits and portable file size restrictions remain unchanged. Because wood is visually emulated with CSS and the existing image, real PBR species maps, visual grading, licensed model rig, and physical-device 3D acceptance are **future gates**. Do not market these samples as authentic species photographs.
