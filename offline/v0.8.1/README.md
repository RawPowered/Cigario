# Cigario Atelier v0.8.1 — Installation Vault & 3D Interaction Beta

This is the offline Android source release for Cigario. It preserves the V0.8.0 source in its original directory.

- **No network:** app has no Internet permission, Cigario cloud account, or live catalog synchronization.
- **My Account is the installation:** user can save an offline `.cigario` file to Downloads or an available storage provider using Android's document picker.
- **Portable backup:** all humidors, lots, events, journals, selected theme and reading preferences; optional on-device PBKDF2/AES-256-GCM passphrase protection; checksum on unprotected file.
- **Restore:** explicit file import, integrity and record validation, replacement confirmation. Never silently merge.
- **3D switch:** Account → Appearance & Reading; humidor offers interactive local CSS perspective presentation (rotate, inspect, open/close lid) and a 2D fallback. This is an artistic 3D beta, **not** yet the final photorealistic mesh model.
- **Build:** download the complete [Windows Android Build Kit](../../README.md) artifact supplied in the chat. Use `BUILD-APP.cmd`, then `CONNECTED-TEST.cmd`.

[Implementation and offline storage contract](android-native/PROJECT/docs/V081_OFFLINE_INSTALLATION.md) · [Release notes](android-native/PROJECT/docs/V081_RELEASE_NOTES.md) · [QA](android-native/PROJECT/docs/V081_QA.md)

Version code **81**, application ID `app.cigario.atelier.dev` (same as V0.8.0). On-device build and Android Storage Access Framework operations **remain unverified** pending Windows installation.
