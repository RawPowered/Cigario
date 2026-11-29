# Cigario Atelier Dev 0.7.1 — Android Studio project

This is a full Java/Gradle Android application built around the approved
V0.7 offline UI. It intentionally has no INTERNET permission.

- Activity: `app/src/main/java/app/cigario/atelier/dev/MainActivity.java`
- UI: `app/src/main/assets/web/`
- Build: `:app:assembleDebug` with AGP 8.9.2 and Gradle 8.11.1
- Package id: `app.cigario.atelier.dev` (separate from older experimental APK)
- Result: `app/build/outputs/apk/debug/app-debug.apk`

Use `BUILD-APP.cmd` or `CONNECTED-TEST.cmd` in the parent folder for
validation and copying the final APK into `APK-OUTPUT/`.

The UI's browser-mode Service Worker is omitted in the native APK because all
assets are packaged locally. Theme and humidor data use WebView localStorage
on the synthetic HTTPS origin `appassets.androidplatform.net`.

No build has been compiled in this environment without the Android SDK.
Please run on Windows and attach logs for any actual compiler/runtime issues.

V0.8.1: compact native footer, isolated content scrolling, fast screen transitions and bundled natural textures. Details in V072-RELEASE-NOTES.md.

New features: private reading controls, book-inspired journal, optimized marble and paper materials, and single-owner native motion. The 3D humidor requires a separate qualification pass in V0.8.2.

## V0.8.1 — Offline installation vault and 3D interaction preview

Use Account → Save / Restore Collection to create a portable, optionally encrypted .cigario file. No Cigario account, server or live sync is required. Interactive 3D can be disabled in Appearance & Reading; regular humidor inventory remains available. See [V0.8.1 contract](docs/V081_OFFLINE_INSTALLATION.md).
