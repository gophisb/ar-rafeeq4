# Ar-Rafeeq 4 Project State

status: PROVEN
version: 3.1.0
baseline: Ar-Rafeeq 4 main
last_verified: 2026-10-05T09:56:53Z

## Current objective
Integrate the proven RAFEEQ Engineering Constitution V3 governance layer without breaking existing Ar-Rafeeq 4 functionality.

## Current task
GOV-V3-INTEGRATE-001

## Current branch
main

## Last verified commit
27402fd3b7b6dec44809dd77bdea2fa22e3da3ee

## Build status
UNKNOWN — no application build claim is made by this governance integration task.

## Test status
PASS — GitHub Actions Run #293 passed all 15 release-gate checks after the review/checkpoint updates.

## Active scoped task — RAFEEQ-SHARE-001

- Status: IMPLEMENTED; CI build and RAECS verification passed. Real-device share-sheet test remains pending.
- Branch: `feature/rafeeq-native-share-card` (based on the APK-matching Android integration source branch).
- Scope: home-page share card, one Capacitor share plugin, installer registration, and offline cache entry.
- Preserved: package ID `com.gophisb.arrafeeq4`, adhan, torch, haptics, prayer engine, qibla, Quran data/audio, and all existing dependencies.
- Build: Android debug APK build #16 succeeded; APK v2 signature verification passed. SHA-256: `238b2c69b68c2068c89111246ff0708c8b810ba3a4730dcfd753ad0a58af7eb4`.
- Signing limitation: the CI debug certificate differs from the supplied `base.apk` certificate. Do not install as an update over the existing app; a matching original signing key is required.
- Runtime status: share chooser not yet tested on a physical Android device.

## System posture
- Existing Ar-Rafeeq 4 application behavior is protected.
- Governance V3 is being introduced on an isolated branch.
- No application feature is intentionally changed by this task.
- Existing RAECS v3.0 governance is retained and upgraded to V3.1 controls.

## Known risks
- Governance validators must be reconciled with this application's existing scripts and requirements.
- Application runtime behavior remains separately unproven until applicable tests are run.
- Evidence from another repository is not valid evidence for this repository.

## Active decisions
- Preserve working application code.
- Integrate governance first, then validate the target repository.
- Do not copy foreign objective evidence as proof for this repository.

## Blocked tasks
- None for automated verification. Merge/release remains a human-owned approval decision.

## Next recommended task
Final checkpoint: governance integration merged as PR #7 at 27402fd3b7b6dec44809dd77bdea2fa22e3da3ee after Run #296 (15/15 PASS) and independent scope review. Application runtime remains separately governed by applicable tests.

## Last checkpoint
Branch created from Ar-Rafeeq 4 main at 394927d916a05ebf6dbb3fa71e23156f21083201.

## Active scoped task — RAFEEQ-HOME-UI-001

- Status: IMPLEMENTED; visual/device verification pending.
- Branch: `design/home-premium-reference-2026-11-23` (PR #22, based on `feature/rafeeq-native-share-card`).
- Scope: one-file visual-only CSS layer appended to `styles.css`.
- Protected and confirmed unchanged against base: `pages/home.html`, `pages/home.js`, and `sw.js`; `.github/workflows/qibla-android-build.yml` was subsequently changed only to add this branch to its push trigger.
- Static review: 34 CSS selectors mapped to existing home-page classes; no missing selectors found.
- CI: RAECS Governance Gate passed. Android build result is UNVERIFIED: the available GitHub Actions integration cannot list push-triggered runs or dispatch a workflow; no APK is claimed.
- Next gate: build and verify APK, then review actual Android screenshot before marking TESTED/PROVEN.


## Active scoped task — RAFEEQ-PRAYER-SOURCE-001

- Status: TESTED (automated/CI); real-device verification pending.
- Branch: `feat/rafeeq-prayer-source-unification-2026-12-01`; draft PR #23 targets the approved design branch.
- Base: `c882dae3be54acb09737ba3b0c6cbac06443c475`; tested head: `bc7cb47f08415830a55a2b52b477be9bf508b620`.
- Scope: validated adapter over the bundled Mihrab Algeria engine; home/prayer next-prayer display, Ramadan inputs, two-day native schedule, offline shell, and regression test.
- Protected: Qibla source, Islamic content/audio data, app identity, dependencies, and governance policy/invariants.
- CI: Android build #32 PASS; Mihrab adapter regression step PASS; APK v2 signature verification PASS; RAECS run #594 PASS.
- APK: 35 MB; SHA-256 `d104632379929fe664cd04dfa5a6d15a5213f8bd7e2da1e67b42f60c6d40f535`; artifact ID `15457454841`.
- Runtime: no device behavior is claimed. Native widget, lock-screen display, and adhan playback improvements remain subsequent gated phases.


## Active scoped task — RAFEEQ-NEXT-PRAYER-SURFACES-001

- Status: TESTED (automated/CI); real-device verification pending.
- Branch: `feat/rafeeq-home-widget-lockscreen-2026-12-01`; draft PR #24 targets PR #23's tested branch.
- Base: `409f44cf6742211981a0ba928eb40ad52247ca84`; tested head: `af711700209cda5f43a4d81169bf251bedaf777f`.
- Scope: native home-screen widget, lock-screen countdown notification, persisted Mihrab two-day schedule, next-transition AlarmManager refresh, boot refresh, installer resources, and regression test.
- Protected: Qibla, Mihrab engine/adapter, native adhan playback service/audio, Quran and other content, app identity, dependencies, and governance policy/invariants.
- CI: Android build #42 PASS; native integration test PASS; APK v2 signature PASS; RAECS run #619 PASS.
- APK: 35 MB; SHA-256 `0e92a48297af9239587ed7ea0421c605aea30111ebab48ade4066d3f8f70439b`; artifact ID `15458757133`.
- Runtime: widget must be added manually from Android launcher Widgets picker. Lock-screen content depends on device lock-screen notification settings; Android 13+ requires notification permission. Real-device behavior not yet verified.


## Active scoped task — RAFEEQ-ADHAN-CONTROLS-001

- Status: TESTED (automated/CI); physical-device verification pending.
- Branch: `feat/rafeeq-adhan-controls-reliability-2026-12-01`; draft PR #25 targets PR #24's tested branch.
- Base: `d0442f96c7ed21f735b969063fdfb11934fd25d4`; tested head: `bdbac61936c9fbfc43d7aff037cad3a34b5dd82c`.
- Scope: silent local notification channel, native full-adhan playback control/stop action, alarm-volume audio attributes, persisted exact alarm timestamps, boot/time/permission restoration, and Android 12+ exact-alarm permission flow.
- Protected: Qibla, Mihrab engine/adapter, prayer widget/lock-screen provider, Quran and other content, adhan audio file, app identity, dependencies, and governance policy/invariants.
- CI: Android build #45 PASS; adhan/widget/prayer regression tests PASS; APK v2 signature PASS; RAECS run #637 PASS.
- APK: 35 MB; SHA-256 `fc9443e27e6bc4b283198164cce215732413586d95dc6a8f3e15d055014798f6`; artifact ID `15458668236`.
- Runtime: no claim of actual audio playback, volume-key response, stop action, or reboot restore on the user's device until physical testing.


## Active scoped task — RAFEEQ-LARGE-PRAYER-WIDGET-001

- Status: TESTED (CI); real-device widget, date rollover, and launcher verification remain pending.
- Branch: \`feat/rafeeq-large-prayer-widget-2026-12-01\`; draft PR targets the tested adhan-reliability branch.
- Base: \`06296d18521ff3d6ca1d623856c4355fcc387c32\`.
- Scope: expand the existing native RemoteViews widget to show city, Gregorian/Hijri dates, native current clock, next prayer/time/countdown, and all six daily Mihrab times including sunrise.
- Data contract: the web bridge supplies validated display data from \`RafeeqPrayerTimes.calculate\`; native code stores and renders it. The existing future prayer schedule remains the source for next-prayer selection and lock-screen countdown.
- Protected: prayer engine and calculations, qibla, adhan playback/scheduling, Quran and other content, app identity, dependencies, governance policy/invariants.
- No Compose/Glance migration and no new dependencies.
- Real-device widget sizing, launcher rendering, date/location accuracy, lock-screen display, and adhan behavior remain unproven.
