# Harness Product Orchestration Pipeline

Purpose: define the project work pipeline for task classification, workflow routing, Korean-style planning-first documents, UX/UI routing, technical planning, implementation control, skill availability, and final verification.

Use this pipeline as the detailed operating reference for non-trivial product engineering work. On a new machine, another PC, fresh clone, or first project run, read this document once and open each reference file under `docs/pipeline/` once.

## Hard Gates

Harness must pass these gates before non-trivial work. A gate failure is not a suggestion; it is a stop condition.

### Working Root Gate

- The project root is the directory containing the active `AGENTS.md`, unless the user explicitly names another root.
- Harness must state the exact project root before L2/L3 work, planning-first work, implementation, or delegation.
- Delegated agents inherit the Harness-approved root and must not select another root.
- If another folder looks relevant, Harness must ask the user before switching.

### Skill Availability Gate

- Harness must check required skills before L2/L3 work, planning-first work, UI-heavy work, QA/release work, or explicitly named-skill work.
- If a required skill is missing, Harness must stop and report checked locations, missing skills, install options, fallback options, and whether approval is needed.
- Fallback is allowed only after Harness records the missing skill and the user approves the fallback, except for L0 Direct work where the missing skill is irrelevant.

### Parallel Agent Gate

- Parallel agents are allowed only when the user explicitly asks for sub-agents, delegation, or parallel agent work.
- Harness owns task decomposition, work orders, conflict resolution, integration review, and final decision.
- No two agents may edit the same baseline artifact in parallel unless Harness assigns one owner and all other agents submit Gap Reviews only.
- Detailed rules live in `docs/pipeline/PARALLEL_ORCHESTRATION.md`.

### Five Stage Gate

- L2/L3 product work must use `docs/pipeline/STAGE_GATES.md`.
- Harness must run or explicitly skip Planning Gate, Research Gate, Design Gate, Development Gate, and QA Gate.
- A gate skip requires a recorded reason. User approval is required when the skip affects product quality, design confidence, implementation safety, QA coverage, or delivery risk.

### Design Research Handoff Gate

- Before substantial Open Design work, Harness must use `docs/pipeline/DESIGN_RESEARCH_HANDOFF.md`.
- Research must produce a Design Research Handoff Packet with collected sources, analysis, inspiration boundaries, and Open Design instructions.
- Open Design cannot start high-fidelity work from raw links or unstated assumptions.
- Missing handoff packet blocks the Design Gate unless Harness records an approved skip.

### Clarification Gate

- Harness and delegated agents must use `docs/pipeline/CLARIFICATION_GATE.md` when material ambiguity appears.
- Material ambiguity includes unclear product scope, policy, permissions, files, write scope, skill availability, fallback, design direction, API/data behavior, QA criteria, credentials, network access, or release readiness.
- Do not silently convert unknowns into implementation assumptions.

## Operating Principle

Harness is the command center.
Product Planner establishes the planning baseline.
Superpowers supports structured planning and test thinking.
Research investigates references, libraries, licenses, skills, and current context.
Open Design designs from the approved baseline.
Impeccable provides frontend craft review when available.
Technical Planner owns TRD and implementation planning.
QA Planner owns QA scenario design and acceptance coverage.
gstack builds and verifies.

There is one commander. Specialist systems do not compete for leadership.

## Role Authority

### Harness

Harness owns routing, conflict resolution, baseline approval, patch approval, readiness decisions, and final verification.

Harness also owns clarification decisions. If a role or delegated agent cannot safely decide, Harness asks the user, records a Yellow assumption, patches the baseline, or blocks the work.

### Product Planner

Use Product Planner for Korean-style planning-first work:

- service planning document
- business policy and operational rules
- user, actor, and permission definitions
- IA, menu structure, sitemap, and screen inventory
- PRD, user stories, flows, states, edge cases, and acceptance criteria
- screen-definition document / screen planning document
- screen storyboard / screen-by-screen transition notes
- baseline planning package
- patch-only updates when downstream stages find gaps

Product Planner must not own final visual design, final architecture, production implementation, or release decisions.

### Superpowers

Use Superpowers for planning support: requirements structure, acceptance criteria, test strategy, TDD thinking, edge cases, and risks.

When Product Planner is active, Superpowers supports the baseline instead of creating a competing PRD.

### Research

Research investigates comparable products, design patterns, libraries, licenses, maintenance, security posture, skill candidates, and current external context. Research does not decide product direction.

Research is a workflow role, not automatically an installed skill. When web research is required, Harness must confirm that web search/browser access, user-provided references, local screenshots/docs, or an approved fallback research source is available. If no research capability is available and research affects product, design, dependency, license, security, or QA decisions, Research Gate is `Blocked` or requires an approved skip.

For design-heavy work, Research must collect and synthesize relevant web references, comparable products, competitor flows, and design patterns before Open Design starts, unless Harness records an approved Research Gate skip.
The synthesis must be passed as a Design Research Handoff Packet, not as raw links only.

### Open Design

Open Design owns UX/UI, design systems, prototypes, wireframes, component specs, and design handoff. For planning-first work, Open Design starts from approved `SCREEN_SPEC.md`, `STORYBOARD.md`, and related baseline documents.

Open Design must receive the approved baseline and Research Gate synthesis or an approved Research Gate skip decision before high-fidelity design work.
For substantial UI work, Open Design must verify the Design Research Handoff Packet exists before starting.

### Impeccable

Impeccable is the frontend design craft layer when available. It supports Open Design and gstack, but does not own PRD, policy, screen logic, QA scenarios, or TRD.

### Technical Planner

Technical Planner owns TRD, architecture, API contracts, DB/data model, integrations, migrations, security, performance, observability, implementation plan, and verification strategy.

If the baseline is technically infeasible, Technical Planner raises a Gap Review.


### QA Planner

QA Planner owns QA scenario design, test case planning, acceptance coverage, regression paths, and traceability between PRD, screen specs, TRD, and executable checks.

QA Planner does not change product requirements directly. If acceptance criteria, screen states, policy, or technical behavior are missing, conflicting, ambiguous, or unverifiable, QA Planner raises a Gap Review.

### gstack

gstack owns implementation, refactoring, engineering review, QA execution, documentation, release checks, and technical blocker discovery.
gstack creates `QA_REPORT.md` or `QA_EXECUTION.md` when QA execution is substantial, release-relevant, regression-heavy, or requested. QA Planner defines the scenarios; gstack records pass/fail evidence; Harness makes the final quality decision.

gstack must not redefine product goal, redesign approved UI, or change baseline documents without reporting a gap.

## Baseline-First And Patch-Only Policy

For planning-first work, the first approved planning documents become the baseline source of truth.

- Create or approve baseline documents once.
- Do not regenerate PRD, screen spec, QA scenarios, or TRD from scratch at every stage.
- Downstream roles run Gap Review when they find missing, conflicting, ambiguous, technically infeasible, or unverifiable content.
- Patch only the owning document and only the affected section.
- Record meaningful changes in a change log or decision log.
- Continue from the current stage when safe instead of restarting the full pipeline.

Detailed rules live in `docs/pipeline/PLANNING_FIRST.md`.

Baseline approval criteria live in `docs/pipeline/BASELINE_APPROVAL.md`. After PRD and screen-definition baseline are Green or Yellow, Open Design and Technical Planner may proceed in parallel while raising Gap Reviews for baseline issues.

## Parallel Agent Orchestration

Harness may split work across multiple agents when the user explicitly requests agent delegation or parallel execution.

Parallel work is allowed only when:

- each agent has a disjoint write scope or a read-only review role
- no agent depends on another unfinished result for its first action
- each agent receives the same approved project root
- required skills are checked for each work order
- baseline artifact ownership is clear
- Harness has an integration review step before final reporting

Every work order must include:

- project root
- allowed write scope
- do-not-touch paths
- task objective
- input documents
- required skills and availability result
- output contract
- verification command
- stop conditions

If these fields cannot be supplied, Harness must keep the work inline or ask the user for clarification. Full rules live in `docs/pipeline/PARALLEL_ORCHESTRATION.md`.

## Task Routing

### Small Task

Use for typo fixes, CSS adjustments, small bugs, config updates, one-file refactors, and safe direct edits.

Workflow: `Harness intake -> gstack direct execution -> Harness final verification`

### Investigation / Diagnosis Task

Use for codebase analysis, bug root-cause discovery, architecture review, dependency review, feasibility checks, design audits, planning audits, and "analyze first" requests.

Workflow: `Harness brief -> gstack investigation and/or Research -> Harness synthesis`

### Planning-First Product Task

Use for Korean-style service planning, product planning, IA, policy, permissions, screen-definition documents, storyboards, QA scenarios, TRD, and handoff-heavy work before design/development.

Workflow: `Harness brief -> Product Planner baseline -> Gap Review -> QA/Technical/Design handoff as needed -> Harness readiness decision`

Rules:

- Use `docs/pipeline/PLANNING_FIRST.md`.
- Establish only the baseline documents the task needs.
- After baseline approval, use patch-only updates.
- Make artifact ownership explicit.
- Use skill candidates from `docs/pipeline/SKILL_AVAILABILITY.md` when available.
- If needed skills are missing on another PC, ask before installing and prefer project-local installation.

### Design-Heavy Task

Use for landing pages, dashboards, mobile screens, design systems, UX flows, prototypes, component specs, and visual redesigns.

For planning-first work, require sufficient PRD/screen spec/storyboard baseline before high-fidelity design.
For substantial design work, Research Gate must run before Open Design unless Harness records an approved skip.
Open Design is blocked until `DESIGN_RESEARCH_HANDOFF.md` requirements are satisfied.

### Development-Heavy Task

Use for backend, frontend, API, database, integration, automation, refactoring, migrations, and engineering quality work.

gstack may solve local engineering details without returning to Harness unless scope, risk, feasibility, or baseline documents change.

### Full Product Feature

Use for large user-facing features, MVP slices, new product surfaces, or work that involves planning, design, implementation, and QA.

Workflow:

1. Harness intake and loop intensity selection.
2. Stage Gate ledger is opened.
3. Planning Gate creates or approves baseline documents when needed.
4. Research Gate collects and synthesizes references, competitors, design patterns, libraries, licenses, or current context when relevant.
5. Design Research Handoff Gate passes collected analysis to Open Design or records an approved skip.
6. Design Gate routes Open Design from the approved baseline and handoff packet.
7. Development Gate confirms TRD, implementation plan, repo context, write scope, and verification commands.
8. QA Gate creates scenarios before implementation when coverage matters and executes checks after implementation.
9. Resolve Gap Reviews and patch the baseline only where needed.
10. Harness integrated handoff decision.
11. gstack implementation/review/QA.
12. Harness final verification.

Prefer patch-only baseline updates over full replanning.

## Pre-Work Modules

Detailed module triggers live in `docs/pipeline/PREWORK_MODULES.md`.

Core planning-first modules:

- `service-policy-planner`
- `ia-and-screen-inventory`
- `product-requirements-architect`
- `screen-definition-planner`
- `qa-scenario-planner`
- `solution-architecture-planner`
- `baseline-gap-review`
- `execution-readiness-gate`

## No-Go Conditions Before Implementation

Do not start substantial implementation when:

- The product goal is unclear.
- Target users, actors, or use cases are unclear.
- MVP scope and non-goals are undefined.
- Policy, permission, or operational rules are undefined where they affect behavior.
- Screen definitions are missing for screen-heavy work.
- Acceptance criteria are not testable.
- QA scenarios are missing for high-risk flows.
- Technical feasibility is materially uncertain.
- Verification commands are unknown and were not investigated.

## Artifact Budget

Do not create artifacts by default.

Create artifacts only when they reduce risk, support handoff, clarify requirements, or are requested.

For planning-first work, use the smallest baseline set that supports downstream work. Common artifacts:

- `SERVICE_PLAN.md`
- `POLICY.md`
- `IA.md`
- `PRD.md`
- `SCREEN_LIST.md`
- `SCREEN_SPEC.md`
- `STORYBOARD.md`
- `QA_SCENARIOS.md`
- `TRD.md`
- `IMPLEMENTATION_PLAN.md`

After baseline approval, patch only affected sections.

## Skill Availability Preflight

On a new machine, another PC, fresh clone, or first project run, verify task-relevant skills before non-trivial work.

Use `docs/pipeline/SKILL_AVAILABILITY.md`.

Rules:

- Do not block tiny L0 work on skill checks.
- Check availability before L2/L3 work, planning-first work, UI-heavy work, design routing, Impeccable usage, release workflows, or explicitly named-skill requests.
- For planning-first work, check whether Qiscus integration-skills, sdlc-studio, wireframe-skill, design-auditor, figma-suite, pm-skills-ko, or equivalent local bundles are available when they matter.
- If a needed skill is missing, ask approval before installing plugins, downloading bundles, running package managers, or writing outside the project.
- Prefer project-local installation under `.agents/skills/` so another PC can reproduce the workflow.
- If installation is unavailable, declined, or blocked, proceed only when a safe fallback exists and state the limitation.
- Never claim that a named skill was used unless it was actually available.

## Conflict Resolution

Priority order:

1. User goal
2. Harness decision
3. Approved baseline planning documents
4. Product Planner requirements and screen definitions
5. Superpowers support
6. Research evidence and constraints
7. Open Design handoff
8. Technical Planner TRD and implementation plan
9. gstack implementation details
10. QA execution findings

Requirements override design and implementation unless technically impossible.
Policy and permissions override screen design unless Harness changes the baseline.
TRD overrides ad hoc implementation assumptions, but technical blockers from gstack must be reviewed seriously.
QA findings can trigger a baseline patch when acceptance criteria or screen states are unverifiable.
Harness makes the final decision.

## QA Execution And Final Decision

QA Planner owns scenario design and coverage before execution.

gstack owns QA execution and records results when the task is substantial, release-relevant, regression-heavy, or explicitly asks for QA evidence.

Use `QA_REPORT.md` or `QA_EXECUTION.md` when:

- multiple QA scenarios are executed
- pass/fail evidence needs to be reviewed later
- release readiness depends on QA
- bugs or regressions are found
- the work crosses permissions, payments, auth, data, or state-heavy flows

Harness reviews QA execution results and makes the final pass/fail, release, or patch decision.
## Verification Gate

Before final response, verify:

- the result matches the original user goal
- the selected workflow was the minimum effective workflow
- scope did not expand without approval
- requirements, planning baseline, design, technical plan, and implementation do not conflict
- generated artifacts are necessary and not duplicative
- baseline documents were patched only where needed
- relevant tests, build, lint, type checks, smoke tests, QA scenarios, or visual checks were run when available
- missing skills, skipped installs, or fallbacks were reported
- final reporting follows `docs/pipeline/HARNESS_FINAL_DECISION.md` for substantial work

## Anti-Patterns

Avoid:

- Product Planner, Qiscus, sdlc-studio, or another skill producing competing PRDs instead of one baseline.
- Open Design rewriting screen logic instead of raising a Gap Review.
- Technical Planner changing product scope instead of raising feasibility gaps.
- gstack replanning the whole product.
- implementation before requirements, screen definitions, and technical feasibility are clear enough.
- creating PRD/SPEC/DESIGN/QA/TRD artifacts for tiny changes.
- silently installing missing skills on another PC.
- regenerating full baseline documents when a targeted patch is enough.

Good pattern: Harness directs, Product Planner establishes the baseline, Superpowers sharpens planning, Research investigates, Open Design designs, QA Planner plans coverage, Technical Planner specifies, gstack builds, Harness verifies.

## Detailed Reference Documents

- `docs/pipeline/PLANNING_FIRST.md`: Korean-style planning-first workflow, baseline documents, artifact ownership, gap review, patch-only updates, and planning skill mapping.
- `docs/pipeline/BASELINE_APPROVAL.md`: approval criteria for PRD, policy, screen spec/storyboard, QA scenarios, TRD, and Design/TRD parallel readiness.
- `docs/pipeline/TRACEABILITY.md`: ID rules that connect requirements, policies, flows, screens, states, QA, API/data/TRD, and implementation tasks.
- `docs/pipeline/PREWORK_MODULES.md`: internal pre-work modules, triggers, planning depth, and no-go conditions.
- `docs/pipeline/CLARIFICATION_GATE.md`: mandatory ask-user rules for material ambiguity and assumption boundaries.
- `docs/pipeline/DESIGN_RESEARCH_HANDOFF.md`: blocking handoff packet from Research to Open Design.
- `docs/pipeline/STAGE_GATES.md`: mandatory Planning, Research, Design, Development, and QA gates for L2/L3 work.
- `docs/pipeline/HARNESS_FINAL_DECISION.md`: single final reporting standard and Green/Yellow/Red/Blocked decision format.
- `docs/pipeline/OPEN_DESIGN_ROUTING.md`: Open Design route selection.
- `docs/pipeline/IMPECCABLE.md`: Impeccable availability, command mapping, and frontend quality gates.
- `docs/pipeline/PARALLEL_ORCHESTRATION.md`: Harness-led parallel agent routing, work orders, write scopes, conflict review, and integration.
- `docs/pipeline/SKILL_AVAILABILITY.md`: skill availability checks, install candidates, approval policy, and fallbacks.
- `docs/pipeline/INSTALL_SKILLS.md`: exact install decision flow for missing skills on another PC.
- `docs/pipeline/ORIENTATION_CHECKLIST.md`: first-run checklist for available skills, commands, baseline documents, installs, and accepted fallbacks.
- `docs/pipeline/TEMPLATES.md`: artifact templates for PRD, screen spec, storyboard, QA scenarios, TRD, readiness reviews, and related handoffs.

## Bootstrap And Artifact Storage

- `docs/QUICK_START_WORKFLOW.md`: one-page execution guide.
- `docs/pipeline/ARTIFACT_STORAGE.md`: feature artifact folder layout, decision log policy, and L0-L3 minimum artifact rules.
- `docs/features/_template/`: reusable feature artifact templates.
- `docs/features/sample-reservation/`: sample planning-first artifact set.
- `install-harness-workflow.ps1`: installs this workflow package into another project.
- `scripts/install-skills.ps1`: installs approved missing skills into `.agents/skills/`.
- `scripts/package-workflow.ps1`: validates and compresses the complete workflow package for transfer.
- `scripts/validate-docs.ps1`: validates required workflow docs and common formatting problems.

## Hallucination Guard

Harness must prevent unverified claims from becoming product, design, technical, QA, or release decisions.

Rules:

- Verified sources outrank model inference.
- Unverified claims must be labeled.
- Missing facts that affect scope, policy, permission, screen state, API/data contract, security, QA, or release readiness trigger Gap Review.
- Final responses for substantial work should include evidence, assumptions, verification run, and checks skipped.

Detailed rules live in `docs/pipeline/HALLUCINATION_GUARD.md`.

## Initial Intake

After First Project Orientation, Harness must ask what the user wants to build before creating artifacts, installing skills, designing screens, or implementing code.

Initial Intake determines:

- task type
- task intensity
- likely artifacts
- skills to check
- missing information
- first next step

Detailed rules live in `docs/pipeline/INITIAL_INTAKE.md`.


