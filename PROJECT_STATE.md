# Ar-Rafeeq 4 Project State

status: IMPLEMENTED
version: 3.1.0
baseline: Ar-Rafeeq 4 main
last_verified: 2026-10-05T09:56:53Z

## Current objective
Correct the home hero mosque image display while preserving existing Ar-Rafeeq 4 behavior.

## Current task
GOV-V3-INTEGRATE-001

## Current branch
build/android-apk-after-mosque-ui-2026-12-23

## Last verified commit
27402fd3b7b6dec44809dd77bdea2fa22e3da3ee

## Build status
PENDING — RAECS-UI-003 Android APK workflow.

## Test status
PENDING — RAECS-UI-003 RAECS and Android build workflows.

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


## Active checkpoint — RAECS-UI-003

- **Scope:** Home hero image presentation and cache invalidation only.
- **Implementation:** Replace the background-painted mosque artwork with a semantic image element preserving its intrinsic ratio; rebalance hero spacing.
- **Protected behavior:** Prayer engine, adhan, Qibla, offline religious content, and user data are untouched.
- **Branch:** `build/android-apk-after-mosque-ui-2026-12-23`.
- **Status:** IMPLEMENTED — automated verification pending; no merge or release claimed.


## Active implementation task

- **Task:** RAECS-UI-003 — show full mosque banner and rebalance home hero.
- **Branch:** `build/android-apk-after-mosque-ui-2026-12-23`.
- **Implementation commit:** `70b8f8ccf8037cda36cb8bdbe952fb5c7c4bb1e1`.
- **Status:** IMPLEMENTED — automated verification pending.
- **Governance note:** The existing constitution validator requires GOV-V3-INTEGRATE-001 to remain the canonical `Current task`; the UI task is separately tracked in TASK_LEDGER.md.
