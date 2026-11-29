# Cigario Atelier V0.7.2 — Mobile UX Refinement

**Purpose:** correct the giant brown navigation footer visible in the user's Android screenshot and improve the four luxury material finishes. This is the same native build project and app identity as V0.7.1.

## Fixes
- Footer is a real, fixed 66 CSS-pixel navigation area inside the screen shell, directly above Android's navigation bar. Android native insets are no longer reserved twice.
- Header and primary actions remain anchored; only main content scrolls; no clipped cards under navigation.
- View Transitions API used for smooth forward/back/tab navigation when supported by Android WebView; CSS transform+opacity fallback otherwise. Preserves reduced-motion preferences and does not animate on typing or inventory filters.
- Leather Black uses real pebble-grain leather texture; Tobacco Brown uses real aged tobacco-leaf venation; Earth has a restrained botanical texture; Marble White remains white/cream/gold/carbon graphite.
- Java WebView overscroll glow/scrollbars removed. No network permission, cloud calls or database dependency.

## How to build
Extract the entire ZIP to D:\SCRIPTS\Cigario or another short Windows path. Run `BUILD-APP.cmd`. Run `CONNECTED-TEST.cmd` with one Android phone connected to install and launch. See `APK-OUTPUT/BUILD-LOG.txt`, `TEST-LOG.txt`, and `DEVICE-LOGCAT.txt`.

## Data safety
Application ID remains `app.cigario.atelier.dev`, versionCode 72. It should install as an **update** over the working V0.7.1 app using the same local debug signing key. Do not uninstall your previous working app; uninstalling can erase local inventory. If Android reports a signature mismatch, export your complete JSON backup before any uninstall.

## Validation status
Source/test checks and browser layout tests are automated; compilation on the user's Windows SDK and physical Android appearance remain to be verified through generated logs and screenshots.
