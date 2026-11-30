# Cigario Atelier v0.8.2 — Grand Humidor Studio / Quality-Gated 3D

This repository contains **offline personalization and scene-qualification work**, not a finished photorealistic 3D humidor. User-approved full-resolution concept images are included in the downloadable Windows build kit but intentionally omitted from the repo to avoid redundant heavyweight assets. The five optimized concept posters used by the app are checked in at `app/src/main/assets/web/assets` and clearly labeled noninteractive.

* Delivered: four cabinet variants, gallery styling options, local cover photos, `.cigario` archive support, 2D fallback, asset validation script with structural and licensing checks.
* Not delivered: qualified hinged glass-door GLB, PBR materials applied to a rigged mesh, finished openable lids/individual stock cigars, real-device 3D benchmark.
* No hosted account, model API, live sync, telemetry or Internet permission.

Build on Windows with the complete ZIP in the original conversation: extract to a short path and run `BUILD-APP.cmd` or `CONNECTED-TEST.cmd`. The expected output is `APK-OUTPUT/Cigario-Atelier-0.8.2-82-debug.apk` after a successful Gradle compile. `ASSET-QUALITY-GATE.cmd` refuses malformed or unrigged GLBs; even a passing structural check **does not automatically approve its visual quality**.

Read [Grand Humidor Spec](android-native/PROJECT/docs/V082_GRAND_HUMIDOR_SPEC.md) · [QA](android-native/PROJECT/docs/V082_QA.md).
