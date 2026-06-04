# Global Project Workflow

This is the daily operating rule for project work after First Project Orientation has been completed.

## Start Gates

Run these gates before non-trivial work. Do not treat them as optional guidance.

### Working Root Gate

- Confirm the project root as the folder containing the active `AGENTS.md`, unless the user explicitly named another root.
- State the exact root in the work brief for L2/L3 work and for every delegated agent.
- If the shell folder, git root, or discovered project folder differs from the active `AGENTS.md` folder, stop and ask the user which root to use.
- Do not search for a better project folder or switch roots without confirmation.

### Skill Availability Gate

- Before L2/L3 work, planning-first work, UI-heavy work, QA/release work, or named-skill work, check required skills using `docs/pipeline/SKILL_AVAILABILITY.md`.
- If a required skill is missing, stop and present install, approved fallback, or cancel choices.
- Do not silently downgrade to a fallback path.
- Do not claim a skill was used unless it was available and actually used.

### Parallel Agent Gate

- Use multiple agents only when the user explicitly asks for delegation or parallel work.
- Before delegation, Harness must decide whether the work is parallel-safe and write bounded work orders.
- Use `docs/pipeline/PARALLEL_ORCHESTRATION.md` for task splitting, work order format, conflict control, and integration review.

### Five Stage Gate

- For L2/L3 product work, use `docs/pipeline/STAGE_GATES.md`.
- Planning, research, design, development readiness, and QA are hard stages. Do not silently skip them.
- A gate may be skipped only with a recorded skip decision and Harness approval. User approval is required when skipping affects product quality, design confidence, implementation safety, QA coverage, or delivery risk.

### Design Research Handoff Gate

- Before substantial Open Design work, use `docs/pipeline/DESIGN_RESEARCH_HANDOFF.md`.
- Research must collect and analyze references before Open Design receives the work.
- Open Design must not start from raw links, unsupported assumptions, or missing research.
- If the handoff packet is missing, block Design Gate or record an approved skip.

### Clarification Gate

- Use `docs/pipeline/CLARIFICATION_GATE.md` whenever a missing decision could change product scope, files, skills, fallback, design, development, QA, security, data, credentials, or release risk.
- Ask the user before making material assumptions.
- Low-risk assumptions are allowed only when reversible, project-local, and recorded for substantial work.

## Roles

Harness is the coordinator and final decision-maker.

- Product Planner: service planning, policy, IA, PRD, screen lists, screen-definition documents, storyboards, baseline documents, and patch control.
- Superpowers: planning structure, requirements, acceptance criteria, test strategy, TDD thinking, and risk framing.
- Research: references, comparable products, current external context, open-source options, licenses, maintenance, and security posture.
- Open Design: UX/UI, design systems, prototypes, component specs, visual handoff, and high-fidelity interaction design.
- Impeccable: frontend design craft layer when available.
- Technical Planner: TRD, architecture, API, data model, integration design, migration design, and implementation planning.
- QA Planner: QA scenarios, acceptance coverage, test cases, regression paths, and traceability between PRD, screen specs, and tests.
- gstack: implementation, refactoring, engineering review, QA execution, documentation, and release checks.

These are workflow roles, not separate agents unless the user explicitly asks for sub-agents or parallel agent work.

## Task Intensity

| Level | Use For | Workflow |
|---|---|---|
| L0 Direct | Tiny fixes, safe one-file edits, simple copy/CSS/config changes, simple answers | Intake -> direct execution -> verification |
| L1 Light | Small ambiguous tasks, low-risk bugs, small UI improvements | Short inline brief -> execution -> verification |
| L2 Standard | Meaningful features, planning-first features, multi-file changes, non-trivial UI or business logic | Stage Gates -> compact artifacts -> implementation -> QA -> verification |
| L3 Full Gate | New product surfaces, major features, Korean-style planning package, migrations, auth/payment/security/data risk | Full Stage Gates -> baseline approval -> research/design/TRD -> readiness -> implementation -> QA -> final verification |

## Pre-Work Rules

- Choose the minimum effective workflow.
- Do not create artifacts by default.
- Create PRD, SPEC, DESIGN, TECH, QA, screen-definition, storyboard, or release artifacts only when they materially reduce risk, support handoff, or are requested.
- Do not ask the user unless missing information blocks safe progress, requires credentials, needs destructive action, or changes irreversible product scope.
- If uncertainty is low-risk and reversible, proceed with a Yellow assumption and verify afterward.
- If uncertainty affects baseline documents, user-visible behavior, permissions, data, security, QA coverage, release risk, skill fallback, file ownership, or write scope, use Clarification Gate instead of assuming.
- If UI/UX quality matters, do not route to Open Design until the Design Research Handoff Packet exists or an approved skip is recorded.
- Before non-trivial code edits, inspect repo state and avoid overwriting user changes.
- For Korean-style planning-first work, read `docs/pipeline/PLANNING_FIRST.md` and establish baseline documents before design or development.
- Treat approved baseline planning documents as the source of truth. Downstream roles patch missing, conflicting, ambiguous, technically infeasible, or unverifiable parts only.
- Use docs/pipeline/BASELINE_APPROVAL.md before treating planning documents as the approved baseline.
- After PRD and screen-definition baseline are Green or Yellow, Design and TRD may proceed in parallel with Gap Review guardrails.
- If a task needs a missing skill, ask approval before installing or downloading it. Prefer project-local install on another PC so the workflow is portable.
- If the user asks for parallel agents, check whether tasks have disjoint write scopes, independent inputs, and a Harness integration review path before dispatch.
- For L2/L3 work, keep a stage gate ledger using `STAGE_GATES.md` and report any skipped gate.

## Baseline And Patch Rules

- Baseline documents are created or approved once at the start of planning-first work.
- Later stages do not regenerate the same documents from scratch.
- Use Gap Review before handoff when a downstream stage finds missing, conflicting, ambiguous, technically infeasible, or unverifiable requirements.
- Patch only the owning section of the owning document.
- Record meaningful changes in a decision log or change log.
- Harness resolves conflicts when PRD, screen definition, QA, TRD, design, and implementation disagree.

## Artifact Budget

- Small task: no standalone artifact.
- Investigation: concise findings in the response; create a report only if reusable.
- Planning-heavy task: prefer one primary artifact such as `PRD.md`, `SCREEN_SPEC.md`, or `IMPLEMENTATION_PLAN.md`.
- Design-heavy task: prefer `DESIGN.md` or `COMPONENT_SPEC.md`; add research or accessibility notes only when useful.
- Development-heavy task: prefer code plus a concise implementation summary.
- Full product feature: allow planning baseline, design handoff, implementation plan, QA or release checklist, but keep each concise.

## Readiness Colors

- Green: proceed.
- Yellow: proceed with explicit assumptions, guardrails, and follow-up checks.
- Red: revise before proceeding because the current direction risks rework or user-visible failure.
- Blocked: stop or ask the user only when Harness cannot safely decide.

## Verification

Before final response, verify:

- The result matches the original user goal.
- L2/L3 stage gates were passed or explicitly skipped with recorded reasons.
- The selected workflow was the lightest sufficient workflow.
- Scope did not expand unnecessarily.
- Generated artifacts are necessary and not duplicative.
- Baseline documents were patched only where needed.
- Changed files are scoped to the request.
- Relevant tests, build, lint, type checks, smoke tests, QA scenarios, or visual checks were run when available.
- Any missing skills and fallback checks were reported when they affected the workflow.
- For substantial work, final reporting follows `docs/pipeline/HARNESS_FINAL_DECISION.md`.

## Hallucination Guard

Use `docs/pipeline/HALLUCINATION_GUARD.md` for substantial work.

- Verify before making claims about files, APIs, dependencies, tests, skills, or external facts.
- Label unverified claims as Assumption, Unknown, Blocked, or Not Verified.
- Do not claim tests/build/lint/QA passed unless the command or check was run.
- Raise Gap Review instead of silently filling missing requirements.

## Initial Intake

Before starting new work, Harness should run a lightweight intake:

- ask what the user wants to build
- identify target users or actors
- distinguish new project vs existing codebase
- classify task type and intensity
- choose the smallest safe workflow

Use `docs/pipeline/INITIAL_INTAKE.md` when the work direction is not already clear.

