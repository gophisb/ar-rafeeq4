# Android APK Build Request — RAFEEQ-ANDROID-APK-001

Date: 2026-12-01
Repository: gophisb/ar-rafeeq4
Build branch: design/home-premium-reference-2026-11-23
Source commit before build trigger: 089c8037c257e0ae39660f53f48e886bd85c52e8

## User-approved build scope
Build an installable Android APK from this design branch while preserving:
- The existing Qibla compass HTML and JavaScript from the supplied Rafeeq APK.
- The existing Algeria prayer-time implementation using the bundled Mihrab method.
- Existing Quran, Tafsir, Azkar, Nawawi, settings, audio, and other application content.
- Existing Android package identity: com.gophisb.arrafeeq4.

## Verified source invariants before build
- pages/qibla.html and pages/qibla.js match the supplied APK byte-for-byte.
- pages/prayer.js, scripts/mihrab-algeria-entry.js, and vendor/mihrab-algeria.js match the supplied APK byte-for-byte.
- Offline Mihrab bundle test passed against the supplied APK's bundled engine.
- The home visual change is scoped to styles.css in PR #22; the home DOM and application behavior are retained.
- The design branch has a newer Service Worker cache version (v26) than the supplied APK (v25), which refreshes the packaged offline app shell.

## Build policy
- Build only from this branch.
- Do not merge PR #22 or modify main.
- Do not change the Qibla compass, prayer calculation engine, or application content.
- Treat APK build, signature verification, and artifact upload as unverified until the GitHub Actions run proves each step.
