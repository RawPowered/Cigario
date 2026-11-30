# Cigario Atelier v0.8.2 — Grand Humidor Studio / Quality-Gated 3D

This repository contains **offline personalization and scene-qualification work**, not a finished photorealistic 3D humidor. User-approved full-resolution concept images are included in the downloadable Windows build kit but intentionally omitted from the repo to avoid redundant heavyweight assets. The five optimized concept posters used by the app are checked in at `app/src/main/assets/web/assets` and clearly labeled noninteractive.

* Delivered: four cabinet variants, gallery styling options, local cover photos, `.cigario` archive support, 2D fallback, asset validation script with structural and licensing checks.
* Not delivered: qualified hinged glass-door GLB, PBR materials applied to a rigged mesh, finished openable lids/individual stock cigars, real-device 3D benchmark.
* No hosted account, model API, live sync, telemetry or Internet permission.

Build on Windows with the complete ZIP in the original conversation: extract to a short path and run `BUILD-APP.cmd` or `CONNECTED-TEST.cmd`. The expected output is `APK-OUTPUT/Cigario-Atelier-0.8.2-82-debug.apk` after a successful Gradle compile. `ASSET-QUALITY-GATE.cmd` refuses malformed or unrigged GLBs; even a passing structural check **does not automatically approve its visual quality**.

Read [Grand Humidor Spec](android-native/PROJECT/docs/V082_GRAND_HUMIDOR_SPEC.md) · [QA](android-native/PROJECT/docs/V082_QA.md).

## Wood-finish development extension (review branch)

Eight *distinct, original procedural SVG grain illustrations* are now bundled with the Android WebView project (oak, walnut, cedar, mahogany, cherry, ebony, teak and maple). The Grand Humidor Studio provides a live swatch, stain color picker, grain and sheen sliders, and separate saved settings for each humidor. All remain offline; the versioned preference object travels in the existing portable `.cigario` backup. They are not a substitute for a licensed photorealistic PBR/GLB cabinet.

The repeatable asset generator is `android-native/PROJECT/tools/generate-wood-grain.cjs`; source/reproducibility tests live in `android-native/PROJECT/qa/test_wood_finishes_v082.cjs`. A pull-request CI workflow runs the offline regression suite and Android SDK 35 debug assembly. Successful CI builds upload both a debug APK and a full Windows build-kit ZIP as downloadable run artifacts. Physical Android appearance/interaction tests and the real 3D quality gates remain open.
