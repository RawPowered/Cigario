# Cigario Atelier V0.8.0 — Luxury Experience Foundation

## Implemented
- Single transition controller (avoids layered full-page snapshot animations)
- Authored cream paper journal with page-turn indication and horizontal swipe
- Ivory journal writing pad with soft ruled field treatment
- Marble White authentic local stone texture and theme-material richness controls
- Reading preferences: text size, density, material intensity, reduce motion, high contrast, future 3D preference
- Previous dark/earth/tobacco themes and all inventory operations preserved
- Same application ID `app.cigario.atelier.dev`; versionCode 80

## Honest scope
- V0.8.0 adds **architecture and preference preparation for 3D**, but no full 3D humidor renderer. See `PROJECT/docs/ATELIER_V080_BUILD_SPEC.md` for the V0.8.2 gate.
- The journal is now a page-based paper reading surface with lightweight turn animation. A physically realistic StPageFlip book engine is future V0.8.1 qualification.
- No network, AI inference, cloud sync or verified catalog in this offline test build.
- The Windows Gradle build and on-device smoothness have **not** been tested in this environment.

## Build
Extract to a short Windows path and run `BUILD-APP.cmd`. The build outputs the debug APK, BUILD-LOG.txt and TEST-LOG.txt under APK-OUTPUT. For installed device testing use `CONNECTED-TEST.cmd`. Preserve inventory backups. Debug-signature continuity depends on the signing key on your computer.
