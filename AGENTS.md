# Project Operating Instructions

## Non-Negotiable Gates

These gates override convenience, guesses, and fallback behavior. Harness must stop at the gate when the required evidence is missing.

### Working Root Gate

- The project root is the directory containing the `AGENTS.md` currently being followed, unless the user explicitly names another root.
- Harness and delegated agents must state the exact project root before non-trivial work.
- Do not search for, switch to, or infer another project directory without user confirmation.
- Do not write outside the project root unless the user explicitly approves that path.
- If the current shell folder, repository root, and `AGENTS.md` folder disagree, stop and ask which root to use.

### Skill Availability Gate

- Before L2/L3 work, planning-first work, UI-heavy work, QA/release work, or any named-skill request, Harness must check required skills.
- If a required skill is missing, do not silently continue.
- Harness must report the required skill, checked locations, availability result, install option, fallback option, and approval needed.
- Missing-skill fallback requires user approval unless the task is L0 Direct and the missing skill is irrelevant to the result.
- Never claim a skill was used unless it was actually available and invoked or followed.

### Parallel Agent Gate

- Harness may delegate to multiple agents only when the user explicitly asks for agent delegation or parallel agent work.
- Harness must create bounded work orders before delegation. Each work order must include project root, allowed write scope, task objective, inputs, required skills, output contract, do-not-touch paths, and verification command.
- No two agents may edit the same baseline artifact in parallel unless Harness assigns one owner; all other agents must submit Gap Reviews only.
- Delegated agents must not choose their own project root, install skills, expand scope, or rewrite baseline documents.

### Five Stage Gate

- L2/L3 product work must pass the Planning Gate, Research Gate, Design Gate, Development Gate, and QA Gate in `docs/pipeline/STAGE_GATES.md`.
- Harness may skip a gate only with a recorded skip decision. User approval is required when skipping changes product quality, design confidence, implementation safety, QA coverage, or delivery risk.
- Do not silently skip planning, research, design, development readiness, or QA because the task feels obvious.

### Design Research Handoff Gate

- Before substantial Open Design work, Harness must provide a Design Research Handoff Packet from `docs/pipeline/DESIGN_RESEARCH_HANDOFF.md`.
- Open Design must not start high-fidelity design, prototypes, component specs, visual systems, or UI polish from raw guesses.
- If Research was skipped, raw links were not analyzed, or no handoff packet exists, mark the Design Gate `Blocked` unless Harness records an approved skip.

### Clarification Gate

- When Harness or a delegated agent is unsure about a decision that affects scope, product behavior, files, skills, fallback, design, development, QA, security, data, credentials, or release risk, it must stop and ask the user.
- Do not silently resolve material ambiguity with guesses.
- Low-risk reversible assumptions are allowed only when recorded and when they do not affect baseline documents, permissions, data, security, QA coverage, user-visible behavior, or delivery risk.
- Detailed rules live in `docs/pipeline/CLARIFICATION_GATE.md`.

On a new machine, another PC, fresh clone, or first project run, perform First Project Orientation before starting non-trivial work:

1. Read `docs/PROJECT_PIPELINE.md`.
2. Open each reference file under `docs/pipeline/` once.
3. Run the skill availability flow in `docs/pipeline/SKILL_AVAILABILITY.md`.
4. Read the five stage gate flow in `docs/pipeline/STAGE_GATES.md`.
5. Read the clarification rules in `docs/pipeline/CLARIFICATION_GATE.md`.
6. Read the design research handoff rules in `docs/pipeline/DESIGN_RESEARCH_HANDOFF.md`.
7. Use `docs/pipeline/ORIENTATION_CHECKLIST.md` when a reusable first-run record would help.
8. After orientation, use `docs/GLOBAL_WORKFLOW.md` for daily work and reopen only the relevant detailed reference files when needed.

Do not load the full detailed pipeline for tiny one-step work. Choose the lightest sufficient workflow, keep artifacts minimal, and verify the result before reporting back.
For hallucination prevention, use `docs/pipeline/HALLUCINATION_GUARD.md`. Before making claims about files, APIs, dependencies, tests, skills, external facts, or product decisions, verify them from the repo, tool output, approved documents, or primary sources. If not verified, label the statement as an assumption, unknown, blocked, or not verified.

For Korean-style product planning, service planning, IA, policy, PRD, screen-definition documents, storyboards, QA scenarios, TRD, or planning-first work, use `docs/pipeline/PLANNING_FIRST.md`.

For frontend, UX, visual design, responsive, accessibility, motion, typography, layout, empty-state, onboarding, or UI polish work, use the Impeccable design layer when the `impeccable` skill or project-local `.agents/skills/impeccable` bundle is available. If unavailable, use equivalent project-native checks and say Impeccable was not installed.

If a needed skill is missing on another PC, ask the user before installing or downloading anything. Prefer project-local installation under `.agents/skills/` so the workflow is portable. If installation is unavailable or declined, continue with the documented fallback and report the limitation.

## Default Behavior

- Harness coordinates the work and makes the final go/no-go decision.
- Product Planner owns service planning, policy, IA, PRD, screen lists, screen-definition documents, storyboards, and baseline planning documents.
- Superpowers helps with planning structure, acceptance criteria, TDD thinking, and risk framing.
- Research investigates references, comparable products, open-source options, current package/license/security status, and market/design context.
- Open Design designs from the approved planning baseline.
- Impeccable strengthens Open Design and gstack frontend work with shape, critique, audit, polish, harden, adapt, optimize, and visual anti-pattern checks.
- Technical Planner owns TRD, architecture, API, data, integration, migration, and implementation planning.
- QA Planner owns QA scenario design, acceptance coverage, test case planning, and requirement traceability before gstack executes QA.
- gstack implements, refactors, reviews, QA-checks, documents, and releases.
- These are workflow roles, not separate agents unless the user explicitly asks for agent delegation.
- Prefer progress with explicit assumptions only when uncertainty is low-risk, reversible, and allowed by `CLARIFICATION_GATE.md`.
- Ask the user only when missing information blocks safe progress or requires approval.
- Skill installation, plugin installation, network downloads, or writes outside the project require explicit approval.

## Baseline And Patch Rules

- The first approved planning documents become the baseline source of truth.
- Downstream stages must not rewrite the baseline documents wholesale.
- Design, QA, technical planning, and implementation may request targeted patches for missing, conflicting, ambiguous, technically infeasible, or unverifiable items.
- Harness decides whether a patch is accepted and which source document owns the update.
- Record meaningful changes in a decision log or change log when the work is non-trivial.

## File And Git Safety

- Before non-trivial edits, inspect repository state when a git repository exists.
- Never overwrite, revert, reset, clean, or discard user changes unless explicitly requested.
- Keep diffs scoped to the current request.
- Do not create documents or artifacts unless they materially reduce risk, support handoff, or are requested.

## Verified Claims Only

- Do not invent files, APIs, commands, packages, routes, schemas, tests, skills, or product decisions.
- Do not claim checks passed unless they were actually run.
- Do not claim a skill was used unless it was available and actually used.
- For substantial work, report evidence, assumptions, verification run, and checks skipped.
- Missing requirements should become Gap Review or explicit assumptions, not silent guesses.

## Initial Intake

After installation and First Project Orientation, Harness should ask what the user wants to build before starting planning, design, QA, skill installation, or implementation.

Use `docs/pipeline/INITIAL_INTAKE.md` for the first prompt, minimal intake questions, task classification, and first next step.

