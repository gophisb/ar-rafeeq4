# Operational Log — RAFEEQ-ADHAN-CONTROLS-001

Date: 2026-12-01
Repository: gophisb/ar-rafeeq4
Branch: feat/rafeeq-adhan-controls-reliability-2026-12-01
PR: #25 (draft; targets tested PR #24 branch)
Base commit: d0442f96c7ed21f735b969063fdfb11934fd25d4
Tested head: bdbac61936c9fbfc43d7aff037cad3a34b5dd82c

## Purpose
Make the full adhan play automatically at the scheduled prayer time, route hardware volume controls to alarm volume, provide an explicit stop action, avoid duplicate sound, and restore scheduled alarms after reboot.

## Changes
- LocalNotifications now uses a new silent channel and silent notification options; it no longer plays a second adhan notification sound.
- The native foreground service remains the only full-adhan audio player.
- Playback notification now has an explicit `إيقاف الأذان` action handled by a dedicated receiver.
- MediaPlayer uses `AudioAttributes.USAGE_ALARM` and speech content type; no app-level interception of global volume keys was added.
- Added bounded WakeLock handling and audio-focus release.
- Native alarm scheduling persists both titles and timestamps, cancels old and legacy alarm IDs before rescheduling, and restores future alarms after boot, package replacement, clock/time-zone changes, and exact-alarm permission grant.
- Settings requests exact-alarm access when the user enables adhan on Android 12+.
- Native alarm scheduling is no longer blocked by LocalNotifications permission; local notification denial does not suppress native full-adhan scheduling.
- Added regression tests and bumped Service Worker cache to v29.
- No dependencies added.

## Protected boundaries
- Qibla HTML/JS and compass source unchanged.
- Mihrab engine/adapter and prayer widget provider unchanged.
- Quran, Tafsir, Azkar, Nawawi and audio assets unchanged.
- App identity and dependency lock unchanged.
- No changes to main or PR #24 base branch.

## Verification
- Mihrab/widget/adhan regression test gate: PASS on tested head.
- Android web preparation, native installer and Capacitor sync: PASS.
- Gradle debug APK build #45: PASS (run ID 46590500068; BUILD SUCCESSFUL).
- APK v2 signature verification: PASS; one signer.
- APK SHA-256: `fc9443e27e6bc4b283198164cce215732413586d95dc6a8f3e15d055014798f6`.
- Artifact ID: `15458668236`; size 32,985,129 bytes; archive digest `7fb661809f5b48807b3de7d634c384c5cb329ab2c77c8ef4932364195f3b2a7e`.
- RAECS Governance Gate #637: PASS (run ID 46590500167).
- Scope review: PR #25 changes 12 scoped files. Qibla HTML/JS, Mihrab sources/bundle, widget provider/plugin/receiver, and package-lock hash match the PR #24 base.
- Earlier CI attempt #44 failed because the widget regression test still expected cache v28 after the intended v29 bump. The assertion was updated; latest run #45 passed.
- Physical-device playback timing, volume-key routing, stop action, exact-alarm settings, notification permission, and reboot restoration: NOT YET TESTED.

## Audio behavior boundary
- Android `USAGE_ALARM` is selected so system volume controls use the alarm-volume route while the adhan is playing.
- This does not guarantee the one-press incoming-call mute behavior on every Android/OEM build. The notification stop action provides a direct stop.
- Local notification channel is intentionally silent to avoid overlapping the native full adhan.

## Decision
Automated gates and scope review passed. Keep PR #25 as a draft pending physical-device tests. Do not merge PR #25, #24, or #23 into main as part of this task.
