# Cigario Atelier V0.8.2 — Grand Humidor Studio

Fully offline Android WebView source, installable via the Windows Gradle build kit.

## This release
- Four art-directed cabinet variants and local material/presentation preferences.
- Local cover-photo selection, sizing and persistence.
- Portable `.cigario` archive includes presentation/photo data (optional AES-GCM encryption).
- The old boxy CSS-3D preview is replaced in normal UI by premium **static concept art clearly labeled as noninteractive**, pending a legitimately premium rigged model.
- No account, Cigario server, remote database or Internet permission.

## Build on Windows
Extract the complete build-kit ZIP into e.g. `D:\Cigario082`. Run `BUILD-APP.cmd` then `CONNECTED-TEST.cmd`. The kit includes source hashes and works with Android SDK 35, JDK17+, Gradle 8.11.1/AGP 8.9.2. It retrieves the verified Gradle wrapper if needed. Expected debug APK name: `Cigario-Atelier-0.8.2-82-debug.apk`.

## Quality gates
Read `docs/V082_RELEASE_NOTES.md`, `docs/V082_QA.md`, and `docs/V082_GRAND_HUMIDOR_SPEC.md`. A `tools/asset-gate.cjs` preflight is included to reject incomplete models; **it can never substitute for photo-realism or physical-device QA**.

The source of truth for models remains the original user-approved three concept images. See references in `docs/V082_GRAND_HUMIDOR_SPEC.md`.
