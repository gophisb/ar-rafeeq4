# Ar-Rafeeq 4 Task Ledger

RAECS uses explicit task IDs to keep agent work bounded and auditable.

| Task ID | Description | Status | Owner | Evidence |
|---|---|---|---|---|
| RAECS-300 | Existing RAECS v3.0 governance baseline | DONE | human/agent | repository baseline |
| GOV-V3-INTEGRATE-001 | Integrate RAFEEQ Engineering Constitution V3 | PROVEN | human/agent | Run #296 15/15 PASS; independent scope review; merged PR #7 |
| RAECS-UI-003 | Show full mosque banner and rebalance home hero | IMPLEMENTED | agent | Commit 70b8f8c; RAECS and Android verification pending |

## GOV-V3-INTEGRATE-001 Contract

- **Objective:** Install the proven V3 governance architecture into Ar-Rafeeq 4 without changing application behavior.
- **Context:** The target repository already contains RAECS v3.0 governance and app-specific operating rules.
- **Dependencies:** Existing scripts, governance files, and GitHub Actions must remain compatible.
- **Allowed files:** Governance documents, governance validators/gates, requirements, ADRs, project state, task ledger, and governance evidence.
- **Forbidden:** Quran/audio/map/prayer/adhan/UI/application feature changes unrelated to governance.
- **Acceptance:**
  1. Constitution V3 exists with normative operating rules.
  2. Machine policy is V3.1 with bounded autonomy, evidence, scope, retry, and self-protection.
  3. Persistent state and task contract exist.
  4. Deterministic constitutional and policy validators pass.
  5. Release gate can evaluate the target repository without foreign evidence.
  6. Independent review confirms scope preservation.
- **Verification:** `bash scripts/release-gate.sh`; `git diff --check`; applicable CI.
- **Risk:** HIGH.
- **Rollback:** abandon this branch or revert only the governance commits.
- **Status semantics:** PLANNED → IMPLEMENTED → TESTED → PROVEN only with evidence. BLOCKED stops progression.

## Rules
- Every material task gets a unique ID.
- Do not silently change task scope.
- A failed task is not marked DONE.
- Closed tasks must point to evidence.

 
## RAECS-UI-003 Contract

- **Objective:** Display the complete mosque banner image on the home screen and refine hero spacing without changing application behavior.
- **Context:** On the installed Android build, only part of the mosque artwork is visible. The current CSS paints the image as a background behind the hero content.
- **Allowed files:** `pages/home.html`, `styles.css`, `index.html`, `sw.js`, this task ledger, project state, changelog, and OPLOG evidence.
- **Forbidden:** Prayer calculations, adhan scheduling/playback, Qibla behavior, Quran/tafsir/hadith/adhkar content, permissions, governance policy, and user data.
- **Acceptance:**
  1. Mosque artwork is a normal image element, not a cropped background layer.
  2. Intrinsic aspect ratio is preserved with `object-fit: contain`.
  3. Hero text and image occupy separate flow space without overlap.
  4. CSS and service-worker cache versions are incremented.
  5. RAECS gate and Android APK workflow pass.
- **Verification:** RAECS Governance Gate; Android APK build and signature verification; inspect changed-file scope.
- **Risk:** LOW — presentation-only change.
- **Rollback:** Revert the single RAECS-UI-003 commit.
- **Status:** IMPLEMENTED — automated verification pending.
