# Five Stage Gates

Use this reference for L2 Standard, L3 Full Gate, planning-first work, design-heavy work, development-heavy work, QA-heavy work, and any work where Harness commands multiple agents.

These gates are a hard process. Do not silently skip them. Do not replace them with vague summaries. Harness may choose a lightweight version for L1 work, but L2/L3 work must either pass each required gate or record an explicit skip decision.

## Core Rule

For substantial product work, Harness controls five stage gates:

1. Planning Gate
2. Research Gate
3. Design Gate
4. Development Gate
5. QA Gate

Design Research Handoff Gate is a mandatory sub-gate between Research Gate and Design Gate for substantial Open Design work. Research Gate is not complete for design-heavy work until the Design Research Handoff Packet exists or Harness records an approved skip.

Each gate must produce one of:

- `Green`: proceed.
- `Yellow`: proceed with recorded assumptions and follow-up checks.
- `Red`: patch required before proceeding.
- `Blocked`: user input, approval, credentials, network access, skill installation, or external access is required.
- `Skipped`: only allowed with a recorded reason and Harness approval. User approval is required when skipping changes product quality, design confidence, implementation safety, QA coverage, or delivery risk.

## Gate Ledger

For L2/L3 work, Harness must maintain a concise gate ledger in the response, a planning artifact, or a decision log:

```text
Stage gate ledger:
- Planning Gate: Green / Yellow / Red / Blocked / Skipped
- Research Gate: Green / Yellow / Red / Blocked / Skipped
- Design Research Handoff: Green / Yellow / Red / Blocked / Skipped
- Design Gate: Green / Yellow / Red / Blocked / Skipped
- Development Gate: Green / Yellow / Red / Blocked / Skipped
- QA Gate: Green / Yellow / Red / Blocked / Skipped
```

For parallel agent work, each work order must state which gate it serves and which output it must return.

## Universal Gate Requirements

Every gate must state:

- project root
- input documents or evidence
- required skills and availability result
- output artifact or inline output
- unresolved assumptions
- stop conditions
- next gate handoff

If a required skill is missing, use the Skill Availability Gate before continuing.
If a material decision is unclear, use `CLARIFICATION_GATE.md` before continuing.

## Planning Gate

Use before research, design, development, or QA when the product direction, scope, policy, IA, screen list, PRD, screen definition, storyboard, or acceptance criteria matters.

Required inputs:

- user goal
- target users or actors
- task classification and intensity
- current project root
- known constraints, risks, and non-goals

Required actions:

- classify the work as L0/L1/L2/L3
- decide whether planning-first applies
- create or patch only the necessary baseline documents
- approve baseline as Green, Yellow, Red, or Blocked using `BASELINE_APPROVAL.md`
- identify which later gates are required

Possible outputs:

- inline brief for L1
- `PRD.md`
- `POLICY.md`
- `IA.md`
- `SCREEN_LIST.md`
- `SCREEN_SPEC.md`
- `STORYBOARD.md`
- `DECISION_LOG.md`

Do not proceed when:

- product goal is unclear
- MVP scope or non-goals are missing for substantial work
- policies, permissions, states, or edge cases affect behavior but are undefined
- acceptance criteria are not testable
- required planning skills are missing without approved fallback
- a required product decision would be guessed instead of confirmed through Clarification Gate

Skip rule:

- Planning Gate may be skipped only for L0 Direct work or when the user explicitly requests a narrow non-product task.

## Research Gate

Use before design, technical planning, library selection, market-facing product decisions, and substantial UX/UI work.

Research is a workflow role, not automatically an installed skill. When web research is required, Harness must confirm the available research capability before proceeding:

- web search or browser access
- user-provided references
- local screenshots or product docs
- approved fallback research source

If no research capability is available and research affects design, product, dependency, license, security, or QA decisions, mark Research Gate `Blocked` or ask the user to approve a skip.

Required inputs:

- Planning Gate result
- approved or provisional baseline documents
- research questions
- known competitors, references, screenshots, or domain examples if provided

Required actions:

- search and collect relevant web references, comparable products, competitor flows, design patterns, open-source candidates, package status, license/security facts, or market context as needed by the task
- record source URLs or local evidence when available
- separate confirmed evidence from assumptions
- summarize common patterns, strengths, weaknesses, risks, and opportunities
- state what should inspire the work and what must not be copied

Possible outputs:

- inline research synthesis
- `DESIGN_RESEARCH_BRIEF.md`
- Design Research Handoff Packet from `DESIGN_RESEARCH_HANDOFF.md`
- `RESEARCH_BRIEF.md`
- dependency/library shortlist
- Gap Review if research contradicts the baseline

Do not proceed when:

- external facts affect product, design, dependency, security, license, or QA decisions but cannot be verified
- required web or source access is blocked and no approved fallback exists
- research reveals a baseline conflict that has not been reviewed by Harness
- the team is unsure whether research can be skipped and has not asked the user or recorded an approved skip

Skip rule:

- Research Gate may be skipped only when no external facts, references, competitors, design patterns, libraries, licenses, current package status, or market context affect the task.
- For design-heavy work, skipping Research Gate requires an explicit Harness decision and usually user approval.

## Design Gate

Use before high-fidelity UI, visual design, component specs, prototypes, responsive layout work, UX polish, or frontend implementation where users will see the result.

Required inputs:

- Planning Gate result
- Research Gate synthesis or approved skip decision
- Design Research Handoff Packet or approved skip decision for substantial Open Design work
- approved PRD/screen spec/storyboard when planning-first applies
- Open Design route decision from `OPEN_DESIGN_ROUTING.md`
- Impeccable availability decision when frontend craft matters

Required actions:

- select the narrowest Open Design route
- verify the Design Research Handoff Packet exists before Open Design starts
- pass research synthesis and approved baseline to Open Design
- create wireframe or high-fidelity design only after screen logic is clear enough
- run critique, Impeccable, or equivalent visual review when quality matters
- raise Gap Review instead of changing product logic, policy, permissions, or baseline requirements directly

Possible outputs:

- `DESIGN_RESEARCH_BRIEF.md`
- `WIREFRAME.md` or low-fidelity prototype
- `DESIGN.md`
- `COMPONENT_SPEC.md`
- Open Design prototype artifact
- design Gap Review

Do not proceed when:

- screen purposes, states, or permissions are unclear for a user-visible flow
- Research Gate is required but missing
- Design Research Handoff Packet is missing for substantial Open Design work
- Open Design or required design skill is missing without approved fallback
- design would change product requirements without Harness-approved baseline patch
- UI/UX copy, interaction behavior, or visual direction affects user decisions and is being guessed

Skip rule:

- Design Gate may be skipped only for non-UI work, L0 Direct changes, or backend/config tasks with no user-visible surface.
- For UI-heavy work, skipping Design Gate requires an explicit Harness decision and usually user approval.

## Development Gate

Use before substantial implementation, refactoring, integration, API, database, migration, auth, payment, security, automation, or frontend build work.

Required inputs:

- Planning Gate result
- Research Gate result or approved skip decision when external facts matter
- Design Gate result or approved skip decision for user-visible work
- approved TRD or implementation plan when architecture, data, API, integration, migration, security, or performance risk exists
- known verification commands

Required actions:

- confirm repo context and project root
- inspect existing patterns before editing
- check git state when the project is a git repository
- define allowed write scope
- create or patch TRD/implementation plan when needed
- confirm tests/build/lint/smoke commands
- for parallel work, assign disjoint write scopes and work orders

Possible outputs:

- `TRD.md`
- `IMPLEMENTATION_PLAN.md`
- code changes
- migration or rollback notes
- engineering Gap Review

Do not proceed when:

- technical feasibility is materially unknown
- affected APIs, data, auth, permissions, or migrations are unclear
- verification commands are unknown and were not investigated
- required development skills or tools are missing without approved fallback
- write scope would overlap with another active agent
- file ownership, target module, environment, or implementation direction is ambiguous and not covered by an approved assumption

Skip rule:

- Development Gate may be skipped only when the task produces no implementation or code/config change.

## QA Gate

Use before final reporting for substantial work and before release-relevant decisions. For L2/L3 work, QA planning must happen before implementation when acceptance coverage matters, and QA execution must happen after implementation when runnable checks exist.

Required inputs:

- Planning Gate baseline
- Design Gate output for user-visible work
- Development Gate output
- approved QA scenarios or test plan
- available verification commands

Required actions:

- create or patch `QA_SCENARIOS.md` when flows, permissions, edge cases, regressions, or state-heavy behavior matter
- map QA scenarios to PRD, screen/state, API/data, TRD, and implementation IDs when traceability matters
- execute available tests, build, lint, type checks, smoke checks, visual checks, or manual QA scenarios
- record pass/fail/blocked evidence
- raise Gap Review when acceptance criteria or screen states are unverifiable

Possible outputs:

- `QA_SCENARIOS.md`
- `QA_EXECUTION.md`
- `QA_REPORT.md`
- traceability matrix update
- final verification summary

Do not proceed to final success reporting when:

- required QA scenarios are missing for high-risk flows
- tests/build/lint/smoke checks were not run but are available
- visual QA is needed but no screenshot/browser/manual check was performed or explicitly skipped
- failing or blocked checks are hidden
- QA pass/fail criteria are unclear and have not passed Clarification Gate

Skip rule:

- QA Gate may be skipped only for L0 Direct work or non-behavioral changes where Harness records why QA is not material.
- Skipping available verification commands is not allowed unless Harness records why they are unavailable, too costly, blocked, or irrelevant.

## Final Harness Decision

Before final response for L2/L3 work, use `HARNESS_FINAL_DECISION.md` as the single final reporting standard. At minimum, Harness must summarize:

```text
Final Harness decision:
- Planning Gate:
- Research Gate:
- Design Research Handoff:
- Design Gate:
- Development Gate:
- QA Gate:
- Remaining assumptions:
- Verification run:
- Checks skipped:
- Decision: Green / Yellow / Red / Blocked
```

Do not claim completion, quality, or readiness without fresh verification evidence.
