# Cigario Atelier V0.7.2 — Mobile Interaction Release

This revision corrects the **oversized footer area** observed on a real Android phone. The original V0.7.1 Gradle app is now running, so this revision uses its same Android application ID (`app.cigario.atelier.dev`) and increases `versionCode` to **72**.

**Build kit:** [Download ZIP in the conversation](../../README.md) — the packaged artifact is `Cigario-Atelier-v0.7.2-Windows-Android-Build-Kit.zip`. GitHub stores the source code and project, **not the generated `source.zip` and APK**. For a Windows build using `BUILD.ps1`, use the complete downloadable kit (which supplies both files and their SHA-256 manifest).

Changes: compact 66px anchored five-tab footer; one scrollable content region; single Android native inset handling; CTA dock above navigation; text-input focus temporarily hides navigation during keyboard entry; View Transitions for forward/back/tab navigation when supported, transform+opacity fallback otherwise; reduced-motion support; richer locally bundled full-grain leather, tobacco leaf, and botanical Earth textures. Marble White stays ivory, gold and carbon graphite.

Existing offline inventory, backend contract, and signature identity are unchanged. No API calls or hosting requirement.

## Verification
- Node.js inventory suite: **18/18 PASS**
- Node.js backend-contract suite: **30/30 PASS**
- Headless Chromium simulated native screens: **360×780, 390×844, 430×932 PASS**
- Footer geometry: **66 CSS px**, anchored at viewport bottom at all three viewport sizes; content scroll stays separate
- All four themes render and switch; no observed JS exceptions
- Acquisition form dock does not overlap navigation
- Footer and CTA hide on text focus, return on blur
- Reduced-motion preference disables screen animations
- Entire Windows kit source manifest: **55 verified source files**, ZIP integrity passes

**Not yet tested:** actual Gradle compilation in the user's Windows environment, full Android hardware keyboard/inset behavior, sustained FPS and physical-device transitions. Send updated `BUILD-LOG.txt`, `TEST-LOG.txt`, and a screenshot for qualification.

All catalog products remain fictional and do not constitute verified catalog data.
