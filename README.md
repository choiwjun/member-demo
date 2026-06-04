# Harness Product Workflow

This package provides a project-level workflow for working with Codex or other AI coding agents on product engineering tasks.

It defines how to classify work, choose the right planning depth, route planning/design/implementation tasks, check required skills, keep baseline planning documents stable, and verify results before reporting back.

## Quick Message To Collaborators

Unzip this package into the project root. On first run, follow `AGENTS.md` -> First Project Orientation. After that, use `docs/GLOBAL_WORKFLOW.md` for daily work and open detailed references only when the task calls for them.

## Install

Unzip this package into the root of the project you want to work on:

```text
your-project/
  AGENTS.md
  docs/
    GLOBAL_WORKFLOW.md
    PROJECT_PIPELINE.md
    pipeline/
      ...
```

## First Project Orientation

On a new machine, another PC, fresh clone, or first project run:

1. Read `AGENTS.md`.
2. Read `docs/PROJECT_PIPELINE.md`.
3. Open each file under `docs/pipeline/` once.
4. Run the skill availability flow in `docs/pipeline/SKILL_AVAILABILITY.md`.
5. Use `docs/pipeline/ORIENTATION_CHECKLIST.md` if a reusable setup record would help.
6. After orientation, use `docs/GLOBAL_WORKFLOW.md` for day-to-day work.

## Daily Use

Use the lightest workflow that safely handles the task:

- `L0 Direct`: tiny fixes and safe one-step edits.
- `L1 Light`: small ambiguous work or low-risk bugs.
- `L2 Standard`: meaningful features, planning-first work, multi-file changes, non-trivial UI, or business logic.
- `L3 Full Gate`: new product surfaces, migrations, auth/payment/security/data risk, major design work, or Korean-style planning packages with PRD/screen definition/TRD/QA handoff.

## Hard Gates

Harness must pass these gates before non-trivial work:

- `Working Root Gate`: use the folder containing the active `AGENTS.md` as the project root unless the user explicitly names another root. Do not search for or switch to another project folder without confirmation.
- `Skill Availability Gate`: before L2/L3, planning-first, UI-heavy, QA/release, or named-skill work, check required skills. If a required skill is missing, stop and ask the user to choose install, approved fallback, or cancel.
- `Parallel Agent Gate`: use multiple agents only when the user explicitly requests delegation or parallel work. Harness must issue bounded work orders and review integration before final reporting.
- `Five Stage Gate`: L2/L3 product work must pass or explicitly skip Planning, Research, Design, Development, and QA gates. Silent skipping is not allowed.
- `Clarification Gate`: when material decisions are unclear, Harness or agents must ask the user instead of guessing.
- `Design Research Handoff Gate`: Open Design must not start substantial design work until research sources are collected, analyzed, and handed off, unless Harness records an approved skip.

## Planning-First Work

Use `docs/pipeline/PLANNING_FIRST.md` when the task needs Korean-style planning documents before design or development:

- service planning document
- service policy / business rules
- IA / menu structure
- feature definition
- PRD
- screen list
- screen-definition document / storyboard
- wireframe
- QA scenario
- TRD / development plan

The first approved planning documents become the baseline. Later stages should patch only missing, conflicting, ambiguous, technically infeasible, or unverifiable parts instead of regenerating all documents.

## Five Stage Process

Use `docs/pipeline/STAGE_GATES.md` for substantial product work:

1. Planning Gate: product direction, scope, policy, IA, PRD, screen definitions, and acceptance criteria.
2. Research Gate: web references, comparable products, competitors, design patterns, libraries, licenses, and current context when relevant.
3. Design Research Handoff Gate: collected research is analyzed and passed to Open Design as a handoff packet.
4. Design Gate: Open Design route selection from the approved baseline plus research synthesis.
5. Development Gate: TRD, implementation plan, repo context, write scope, and verification commands.
6. QA Gate: QA scenarios, traceability, executable checks, smoke checks, visual checks, and final evidence.

Harness may skip a gate only with a recorded reason and approval.

## Skill Availability

Do not assume every machine has the same skills installed.

Before non-trivial work, especially planning-first, UI-heavy, release, or explicitly named-skill work, check `docs/pipeline/SKILL_AVAILABILITY.md`.

If a needed skill is missing on another PC, ask before installing, downloading, or writing outside the project. Prefer project-local installation under `.agents/skills/` so the workflow is portable. If installation is unavailable or declined, use the documented fallback and report the limitation.

Use `docs/pipeline/INSTALL_SKILLS.md` for the exact install decision flow.
## Artifacts

Do not create PRD, SPEC, DESIGN, TECH, QA, screen-definition, storyboard, or release artifacts by default.

Create artifacts only when they reduce risk, support handoff, clarify requirements, or are requested.

Use `docs/pipeline/TEMPLATES.md` only when an artifact is actually needed.

## Verification

Before final reporting, verify:

- The result matches the original goal.
- Scope did not expand unnecessarily.
- Baseline documents were patched only where needed.
- Changed files are scoped to the task.
- Relevant tests, build, lint, type checks, smoke checks, QA scenarios, or visual checks were run when available.
- Missing skills, skipped checks, or fallback paths are reported clearly.

## Quick Start And Artifact Storage

- `docs/QUICK_START_WORKFLOW.md`: one-page execution guide for starting work.
- `docs/pipeline/ARTIFACT_STORAGE.md`: feature folder layout, change log policy, and L0-L3 minimum artifact rules.
- `docs/pipeline/CLARIFICATION_GATE.md`: ask-user rules for material ambiguity and assumption boundaries.
- `docs/pipeline/DESIGN_RESEARCH_HANDOFF.md`: blocking Research-to-Open-Design handoff requirements.
- `docs/pipeline/STAGE_GATES.md`: hard five-stage process for planning, research, design, development, and QA.
- `docs/pipeline/HARNESS_FINAL_DECISION.md`: single final reporting standard for substantial work.
- `docs/pipeline/PARALLEL_ORCHESTRATION.md`: Harness-led parallel agent delegation, work orders, conflict review, and integration.
- `docs/features/_template/`: reusable feature artifact templates.
- `docs/features/sample-reservation/`: compact sample artifact set for onboarding.

Use `install-harness-workflow.ps1` to install this workflow into another project. External skills are not installed automatically; use `scripts/install-skills.ps1` only after approval.
Use `scripts/package-workflow.ps1` to validate and compress the complete workflow package for transfer.

## Hallucination Guard

This package includes `docs/pipeline/HALLUCINATION_GUARD.md` to reduce unverified claims. Substantial work should distinguish confirmed evidence, assumptions, unknowns, blocked checks, verified checks, and not-verified checks.

## First Use After Install

After installing the workflow into a project, open that project in Codex and start with:

```text
Read AGENTS.md and run First Project Orientation.
Then ask me what I want to build and classify the work using the Harness workflow.
```

Harness should use `docs/pipeline/INITIAL_INTAKE.md` before creating artifacts or implementing.

