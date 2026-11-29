# Cigario Atelier V0.8.0 — Luxury Experience Foundation

This is the source-controlled Windows Android Gradle project for the V0.8.0 phase. The working V0.7.2 release is preserved at `offline/v0.7.2/`.

**Implemented:** one low-cost navigation animation controller, properly materialized Marble White, cream paper notebook with page-turn indication and horizontal swipe, tactile quick/advanced journal writing surface, text-size/density/material/motion/contrast settings. All display preferences are separate from the inventory database.

**Not implemented yet:** true physical book-curvature rendering (V0.8.1) and a realistic interactive 3D humidor (V0.8.2). The 3D scene spec and adapter boundary are documented; there is no fake 3D claim in this release.

**Build:** Download the complete V0.8.0 Windows Android Build Kit ZIP from the conversation. Run `BUILD-APP.cmd` or `CONNECTED-TEST.cmd` on Windows with Android SDK 35. The repository contains the project's actual source but not the generated `source.zip` duplication; the provided ZIP has complete integrity-protected scripts and archive. The expected APK is `APK-OUTPUT/Cigario-Atelier-0.8.0-80-debug.apk` after successful local compilation.

[Full implementation contract](android-native/PROJECT/docs/ATELIER_V080_BUILD_SPEC.md) · [QA gates](android-native/PROJECT/docs/V080_QA.md) · [Windows launcher](android-native/BUILD.ps1)
