# Operational Log — RAFEEQ-ADHAN-EXACT-ALARM-RESTORE-001

Date: 2026-12-01
Repository: gophisb/ar-rafeeq4
Branch: fix/rafeeq-adhan-permission-restore-2026-12-01
Base: 06296d18521ff3d6ca1d623856c4355fcc387c32
Target: feat/rafeeq-adhan-controls-reliability-2026-12-01

## Finding
The Android installer registers the broadcast action
\`android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED\`,
and the PR #25 implementation documents restoration after exact-alarm permission grant. However, \`RafeeqAdhanBootReceiver.onReceive\` did not include that action in its accepted-action condition, so the receiver ignored the grant event.

## Change
- Handle the exact-alarm permission-state-changed action in the existing receiver.
- Reuse \`RafeeqAdhanPlugin.restoreScheduledAlarms\`; do not duplicate scheduling logic.
- Add a regression assertion to the existing prayer bundle test.
- Add this branch to the Android build workflow push trigger.

## Protected
No changes to adhan audio, MediaPlayer service, alarm persistence format, prayer calculations, widget, lock-screen countdown, Qibla, Quran/content, dependencies, package identity, or governance policy/invariants.

## Verification
- Prayer bundle + exact-alarm restore regression test: PASS (workflow run 46727826630).
- Android Gradle build: PASS; BUILD SUCCESSFUL.
- APK v2 signature verification: PASS.
- APK SHA-256: `60bce2154914697da50ab9fcef4d3248548b97b8a64b3b2143cb2604b72f637c`.
- Artifact ID: `15533010721`; size 32,987,331 bytes.
- RAECS Governance Gate: PASS (run 46727846488).
- Real-device validation after granting exact-alarm permission remains mandatory.

## Rollback
Revert this task's commit on its feature branch only.
