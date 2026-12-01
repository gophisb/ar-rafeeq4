# Operational Log — RAFEEQ-PRAYER-SOURCE-001

Date: 2026-12-01
Repository: gophisb/ar-rafeeq4
Branch: feat/rafeeq-prayer-source-unification-2026-12-01
PR: #23
Base commit: c882dae3be54acb09737ba3b0c6cbac06443c475

## Purpose
Unify all user-visible and scheduled next-prayer data on the existing bundled Mihrab Algeria method before implementing Android home-screen and lock-screen surfaces.

## Changes
- Added a validated `RafeeqPrayerTimes` adapter over the existing offline `RafeeqAlgeriaPrayer` engine.
- Routed home-page and prayer-page next-prayer display through the adapter, including tomorrow's Fajr.
- Routed Ramadan timing inputs and native notification scheduling for today and tomorrow through the adapter.
- Removed generic-engine fallback from the affected display/scheduling paths; missing Mihrab data fails closed.
- Added deterministic adapter regression tests.
- Added the adapter to the offline app shell and bumped the cache version from v26 to v27.
- Added the isolated feature branch to the existing Android build workflow trigger.

## Protected boundaries
- No changes to Qibla files or compass implementation.
- No changes to Quran, Tafsir, Azkar, Nawawi, or audio data.
- No changes to package identity or dependencies.
- No changes to the constitution, policy, or invariants.
- No native adhan playback changes in this phase.

## Verification
- GitHub Actions Android build #29: IN PROGRESS at log creation.
- RAECS Governance Gate #589: IN PROGRESS at log creation.
- Real-device timing comparison and background alarm delivery: NOT YET TESTED.

## Decision
Do not advance to the Android widget/lock-screen implementation until this phase's automated gates pass and the diff is reviewed. Do not merge into the design branch or main.
