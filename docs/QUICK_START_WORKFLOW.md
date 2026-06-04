# Quick Start Workflow

Use this one-page guide when starting work in a project that has this Harness workflow installed.

## Start Here

1. Read `AGENTS.md`.
2. For daily work, read `docs/GLOBAL_WORKFLOW.md`.
3. For planning-first work, read `docs/pipeline/PLANNING_FIRST.md`.
4. For baseline approval, use `docs/pipeline/BASELINE_APPROVAL.md`.
5. For artifact location and minimum artifact rules, use `docs/pipeline/ARTIFACT_STORAGE.md`.
6. For missing skills, use `docs/pipeline/SKILL_AVAILABILITY.md` and `docs/pipeline/INSTALL_SKILLS.md`.
7. For parallel agent work, use `docs/pipeline/PARALLEL_ORCHESTRATION.md`.
8. For L2/L3 product work, use `docs/pipeline/STAGE_GATES.md`.
9. For ambiguous or missing decisions, use `docs/pipeline/CLARIFICATION_GATE.md`.
10. For substantial Open Design work, use `docs/pipeline/DESIGN_RESEARCH_HANDOFF.md`.

## Hard Gates

Before non-trivial work:

1. Confirm the project root as the folder containing the active `AGENTS.md`.
2. Check required skills for L2/L3, planning-first, UI-heavy, QA/release, and named-skill work.
3. If a required skill is missing, stop and ask the user to choose install, approved fallback, or cancel.
4. If the user asks for parallel agents, create bounded work orders before dispatch.
5. For L2/L3 work, open a five-stage gate ledger and do not silently skip Planning, Research, Design, Development, or QA gates.
6. If a material decision is unclear, ask the user instead of guessing.
7. Before Open Design, require a Design Research Handoff Packet or approved skip.

## Task Flow

```text
User request
-> Harness classifies task size and type
-> Working Root Gate
-> Skill Availability Gate when required
-> Clarification Gate when material decisions are unclear
-> For L2/L3: Five Stage Gates
-> Planning Gate: create only required baseline docs
-> Research Gate: collect and synthesize references when required
-> Design Research Handoff: pass collected analysis to Open Design
-> Design Gate: route Open Design from baseline plus research
-> Development Gate: confirm TRD, write scope, and verification commands
-> QA Gate: plan coverage and execute available checks
-> If parallel work requested: Harness creates bounded work orders
-> Approve baseline with Green / Yellow / Red / Blocked
-> Design and TRD may proceed in parallel when baseline is Green/Yellow
-> QA Planner creates scenarios
-> gstack implements and executes QA when needed
-> Harness verifies and reports final decision
```

## Stop Points

Stop and ask the user when:

- product goal or scope is unclear
- user approval is needed for scope change
- missing credentials or external access block work
- destructive action is required
- installing or downloading a missing skill is needed

## Patch Rule

After baseline approval, do not rewrite all documents. Use Gap Review and patch only the owning document section.

## Minimum Artifact Rule

Use the smallest artifact set that makes the task safe:

- L0: no standalone artifact
- L1: inline brief only
- L2: PRD, SCREEN_SPEC, QA_SCENARIOS, or TRD only when needed
- L3: baseline package, QA scenarios, TRD, and traceability when the feature is substantial

## Hallucination Guard

Before final response:

- Evidence used
- Assumptions made
- Verification run
- Checks skipped and why

Use `docs/pipeline/HALLUCINATION_GUARD.md` when the task is substantial or high-risk.

## Initial Intake

After orientation, ask the user what they want to build before creating artifacts or implementing.

Start with:

```text
What do you want to build in this project?
A rough one-sentence idea is enough. I will classify whether this needs planning, design, development, or a smaller direct workflow.
```

Then classify the task and choose the smallest safe workflow.

