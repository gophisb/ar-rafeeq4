# Operational Log — RAFEEQ-LARGE-PRAYER-WIDGET-001

Date: 2026-12-01
Repository: gophisb/ar-rafeeq4
Branch: feat/rafeeq-large-prayer-widget-2026-12-01
Base: 06296d18521ff3d6ca1d623856c4355fcc387c32
Target: feat/rafeeq-adhan-controls-reliability-2026-12-01

## Purpose
Expand the existing Android home-screen prayer widget into a large daily prayer card matching the user's supplied visual reference, while preserving the current native widget and lock-screen countdown architecture.

## Approved scope
- Display city/location label, Gregorian date, Hijri date, and native Android current clock.
- Display next prayer name, time, and native countdown.
- Display Fajr, sunrise, Dhuhr, Asr, Maghrib, and Isha times from the bundled Algeria Mihrab engine.
- Visually highlight only the next obligatory prayer; sunrise is displayed but never scheduled as an adhan.
- Keep the existing RemoteViews implementation; no Jetpack Compose/Glance migration and no dependencies.
- Preserve PR #23 prayer source and PR #25 adhan implementation unchanged.

## Implementation
- Extend the existing widget data contract with a validated display payload and prayer keys.
- Persist display metadata and all six validated times in the existing widget SharedPreferences.
- Use Android TextClock for the live clock and Chronometer for the native countdown.
- Refresh the widget at local midnight as well as after the next prayer transition; render current Gregorian and Umm al-Qura Hijri dates natively.
- Persist today's and tomorrow's six Mihrab times with local date keys; at midnight switch the displayed row to the next day's schedule without needing the app process.
- Add gold active-prayer and neutral prayer-cell drawables.
- Increase the widget's minimum footprint and retain horizontal/vertical resizing.
- Bump the Service Worker cache to v30 and add the new branch to the Android build workflow trigger.
- Extend the widget integration regression test.

## Protected boundaries
- No changes to Mihrab calculation algorithms or prayer engine.
- No changes to native adhan service, receivers, exact-alarm scheduling, or adhan audio.
- No changes to Qibla, Quran, Tafsir, Azkar, Nawawi, package identity, dependencies, or governance policy/invariants.
- Main and the three existing feature PRs remain untouched.

## Baseline integrity checkpoint
- The final feature commit tree is based on the exact PR #25 head tree (`06296d18521ff3d6ca1d623856c4355fcc387c32`); the PR #23/#24/#25 source files remain present and inherited.

## Verification
- Mihrab/widget/adhan regression test step: PASS (workflow run 46728128047).
- Android Gradle build: PASS; BUILD SUCCESSFUL.
- APK v2 signature verification: PASS.
- APK SHA-256: `79878b1e05ff09a6201087712dbdeaf58271f0c6445f92b5d2ff38db42e2842a`.
- Artifact ID: `15530028765`; size 32,994,212 bytes.
- RAECS Governance Gate: PASS (run 46728138554).
- Physical-device widget placement, resizing, date rollover, and display accuracy: NOT YET TESTED.
- Physical-device validation is mandatory before PROVEN: add widget from launcher, inspect full/compact resize, verify all displayed times against the app, change location, cross midnight, and verify widget refresh.
- Lock-screen countdown and adhan behavior remain subject to their separate real-device acceptance checks.

## Rollback
Revert this task's commit on its feature branch only. Do not merge this PR or any predecessor PR into main without human approval and all required checks.
