# Cigario Atelier V0.8.1 — Installation Vault and Interactive Humidor

**Scope:** Fully offline test build. No Cigario server, API, registration, AI provider or synchronization. This version extends V0.8.0 without replacing its local data key, schema or application ID.

## What is implemented

- **My Account is this installation.** No cloud identity or login is created. Every user record remains on the device unless the person explicitly exports it.
- **Cigario Storage File:** Save a portable `.cigario` JSON envelope from Account → Save / Restore Collection. All humidors, lots, event history (including transfers/corrections), journal entries, original costs, theme, reading preferences and local reconciliation identifiers are included. It contains no Cigario server credentials.
- **Password-protected option:** Passphrase of 10+ characters uses PBKDF2-HMAC-SHA-256 (210,000 iterations, 16-byte salt) and AES-256-GCM (12-byte IV), with WebCrypto on-device. No passphrase recovery. Without a passphrase, the file is **not encrypted**, although it has an SHA-256 integrity checksum. Do not confuse integrity with confidentiality.
- **Android Storage Access Framework:** The native app's `CigarioHost.savePortableFile()` triggers ACTION_CREATE_DOCUMENT, allowing the user to select a local folder or an installed cloud document provider. The app contains no Internet permission. Uploading to a provider is the user's OS/provider action, not Cigario synchronization. Cancellation makes no changes to the collection.
- **Import:** System file picker selects a `.cigario` file; decryption/checksum and all inventory reference checks happen before a full-collection replacement confirmation. There is no auto-merge. Installation ID is not overwritten by import.
- **3D interactions toggle:** Account → Appearance & Reading → Interactive 3D presentation; also a shortcut in Humidor when off. Turning it off uses the fast 2D inventory. Preference persists separately from collection data.
- **Interactive humidor beta:** CSS perspective model with drag/arrow-key rotation, hinged lid, named-humidor selection and accurate displayed stock count. Cigar positions are **decorative**, not to scale. No network, WebGL dependency or API.

## Storage and migration cautions

1. `android:allowBackup=false`: Android OS account backups are deliberately not relied upon. Only a file exported by the person is portable.
2. This preview stores editable records in WebView localStorage. Android may delete app storage on uninstall, clear data, or some migrations. Save a Cigario file before destructive actions.
3. File backups are user-managed. No automatic cloud backup, password recovery, file versioning, reconciliation, live sync or file encryption at rest outside the optional password-protected envelope.
4. The current catalog contains fictional demo records. Backup does not transform these into verified catalog products.
5. Stock and provenance must be validated before replacement. The pre-existing V0.8.0 inventory validator is retained.

## Android version

- Application ID: `app.cigario.atelier.dev` (unchanged)
- Version code: 81; version name `0.8.1`
- Compile/target SDK: Android 35, Java 17 / AGP 8.9.2 / Gradle 8.11.1
- Required permissions: **no INTERNET**, **no external storage permission**. SAF is user-initiated.
- Windows build: `BUILD-APP.cmd`; test and install: `CONNECTED-TEST.cmd`.

## Acceptance gates and known limitations

- Node inventory suite: 18/18 passing.
- Node backend-contract suite: 30/30 passing (no network).
- Portable vault cryptography suite: 15 assertions passing, including wrong passphrase and tampering.
- Chromium layout tests: 3D on/off, lid open/close, storage form and no horizontal overflow at 360×780, 390×844 and 430×932.
- **Not executed in this environment:** actual Windows Gradle build, Android storage-provider permission flow, native WebView save and restore on a phone, cryptographic performance on mobile hardware, and exact photorealistic WebGL humidor rendering.
- **3D fidelity:** this is a performance-friendly interactive CSS 3D presentation beta. The higher-fidelity mesh-based 3D humidor remains a separate, gated stage.

## Required physical test journey

1. Upgrade without uninstalling; make a backup of existing inventory first.
2. Account → Appearance & Reading: turn 3D off, check 2D humidor, turn it on, rotate model, operate lid, change selected humidor.
3. Account → Save / Restore Collection: save unencrypted `.cigario` in Downloads through Android's chooser and verify file exists.
4. Save password-protected `.cigario`, inspect that it has `protected: true` and no visible cigar/journal text.
5. Add one new inventory lot and journal entry. Restore the earlier file after confirmation and verify records revert to the saved snapshot.
6. Attempt a wrong passphrase; verify rejection without any change to current inventory.
7. If a cloud provider appears in the Android file chooser, test a manual Save there. The provider may need internet even though Cigario itself does not.
8. Check keyboard, safe-area footer, screen transitions and memory consumption on hardware.

**Preserve the V0.8.0 ZIP as a rollback reference.** It has the same app ID, so switching down may be restricted by Android version-code rules. Never uninstall before exporting a working collection backup.
