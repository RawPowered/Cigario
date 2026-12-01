CIGARIO ATELIER DEV / ANDROID GRADLE SOURCE

This is an actual Android Gradle Java/WebView project for Cigario v0.7 UI.
It loads local assets through a first-party WebViewClient onto a secure HTTPS synthetic origin.
It DOES NOT use the experimental SDK-free APK builder.
No INTERNET permission, remote fonts, cloud accounts, AI services or telemetry.

For Windows: start with BUILD-APP.cmd in the parent kit folder.
Open this PROJECT folder in Android Studio to edit native or web code.
The first Gradle build downloads plugin/build dependencies; the app itself runs offline.

Local inventory stays on the device. If you uninstall, the local data is lost unless
exported via Account > Import / Export / Backup first.
The app id app.cigario.atelier.dev is intentionally distinct from prior experimental APKs.

V0.8.5 source: opt-in refined gallery cabinet; see docs/V084_GALLERY_REFINEMENT.md.

V0.8.5 source: dedicated humidor libraries, shared 2D/3D inventory, explicit shelf assignment and isolated demo. See docs/V085_LIVING_LIBRARY.md.

V0.8.6: Stationary first-person humidor interior, up to 30 configurable cigar boxes per humidor, 20 slot controls per box, label textures for each cigar, never creating stock. See docs/V086_FIRST_PERSON_BOX_LIBRARY.md.