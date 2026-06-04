# Planning-First Workflow

Use this reference when the work needs Korean-style product planning before design or development.

This flow is for service planning, product planning, policy, IA, PRD, screen-definition documents, storyboards, QA scenarios, TRD, and handoff-heavy work.

## Core Rule

The first approved planning documents become the baseline source of truth.

Downstream roles do not rewrite the baseline from scratch. They run gap reviews and patch only missing, conflicting, ambiguous, technically infeasible, or unverifiable parts.

## When To Use

Use this flow for:

- new product or feature planning
- service planning documents
- business rules, policy, permissions, or operational constraints
- IA, menu structure, sitemap, or navigation planning
- PRD, user stories, acceptance criteria, or Gherkin-style scenarios
- screen lists, screen-definition documents, screen storyboards, or screen planning documents
- wireframes or low-fidelity screen previews
- QA scenarios and test cases before implementation
- TRD, API, DB, integration, migration, or development planning
- handoff from planning to design, QA, or development

Do not use this flow for tiny L0 tasks, direct copy edits, small CSS changes, or implementation-only fixes where planning context is already clear.

## Standard Flow

```text
Request
-> Harness classification
-> Product Planning baseline
-> Gap Review
-> Screen Planning / Storyboard
-> Wireframe if useful
-> QA Scenario draft
-> Design and TRD in parallel when baseline is Green/Yellow
-> Gap Review and targeted patches
-> Implementation
-> QA / Verification
-> Final Harness decision
```

## Roles And Ownership

| Role | Owns | Does Not Own |
|---|---|---|
| Harness | routing, conflict resolution, baseline approval, patch approval, go/no-go | rewriting specialist outputs in detail |
| Product Planner | service plan, policy, IA, PRD, screen list, screen definition, storyboard, baseline docs | final visual design, final technical architecture |
| Research | market, references, comparable products, skill/library/license checks | product decision authority |
| Wireframe | low-fidelity screen preview from screen definition | product requirements or final visual design |
| QA Planner | QA scenario, test cases, acceptance coverage review | changing requirements without patch approval |
| Technical Planner | TRD, architecture, data, API, integration, migration, implementation plan | product scope or visual design |
| Open Design | high-fidelity UX/UI, design system, prototype, component spec | rewriting PRD or screen-definition logic |
| gstack | implementation, test execution, QA verification, release checks | changing baseline documents without reporting gaps |

## Baseline Documents

Create only what the task needs. Common baseline documents:

- `SERVICE_PLAN.md`: service concept, goals, users, scope, constraints, business context.
- `POLICY.md`: business rules, permissions, operational rules, restrictions, compliance notes.
- `IA.md`: sitemap, menu structure, navigation, information hierarchy.
- `PRD.md`: requirements, user stories, flows, states, edge cases, data needs, acceptance criteria.
- `SCREEN_LIST.md`: screen inventory, route/path, purpose, owner, related flow.
- `SCREEN_SPEC.md`: screen-definition document / screen planning document with fields, actions, states, validation, permissions, empty/loading/error/success states.
- `STORYBOARD.md`: screen-by-screen user journey, transitions, decision points, messages, modal/dialog behavior.
- `QA_SCENARIOS.md`: normal, edge, permission, failure, regression, and acceptance scenarios.
- `TRD.md`: architecture, API, DB, integration, migration, security, performance, observability, implementation decisions.
- `IMPLEMENTATION_PLAN.md`: task breakdown, affected files, test plan, rollout and rollback notes.

## Artifact Owner Rule

Each artifact has one owner and one source of truth.

| Artifact | Owner | Patch Rule |
|---|---|---|
| Service plan | Product Planner | Product Planner patch after Harness approval |
| Policy | Product Planner | Product Planner patch after QA/Tech/Design gap review |
| IA | Product Planner | Product Planner patch with Open Design input |
| PRD | Product Planner | Product Planner patch after QA/Tech/Design gap review |
| Screen list | Product Planner | Product Planner patch with Open Design input |
| Screen spec / Storyboard | Product Planner | Product Planner patch after Design/QA/Tech gap review |
| Wireframe | Wireframe or Open Design | Update within approved screen spec |
| QA scenarios | QA Planner | QA patch; requirement changes patch PRD/screen spec |
| TRD | Technical Planner | TRD patch; scope changes patch PRD |
| Design spec | Open Design | Design patch; flow/policy changes patch PRD/screen spec |
| Implementation plan | Technical Planner or gstack | Update within approved TRD scope |

## Wireframe Use

Wireframes are optional for L0/L1 work and for backend-only changes.

Use a low-fidelity wireframe when the task has new screens, complex forms, multi-step flows, unfamiliar information architecture, role-specific views, or a high risk of design/development misunderstanding.

Product Planner or a wireframe skill may create low-fidelity wireframes from the approved screen spec. Open Design owns high-fidelity prototypes and visual design after the screen spec is clear enough.
## Gap Review

Run a gap review when a downstream stage finds a problem.

Classify the gap:

- Missing: required information is absent.
- Conflict: two documents disagree.
- Ambiguous: the implementation or QA result could differ by interpretation.
- Infeasible: design or technical work cannot safely follow the current baseline.
- Unverifiable: QA cannot test the requirement or acceptance criteria.
- Out of scope: the requested change exceeds the approved baseline.

## Patch vs Scope Change

Use a patch when the change clarifies, completes, or corrects the approved baseline without changing the user goal, MVP boundary, pricing/business policy, permission model, primary flow, data ownership, or delivery risk.

Treat it as a scope change when it adds a new user role, new core flow, new screen group, new integration, new data entity, new payment/security/compliance concern, or changes the approved MVP/non-goals.

Scope changes require Harness review and usually user approval before downstream work continues. Do not hide scope changes inside patch-only updates.
## Patch-Only Update

When a gap is accepted:

1. Identify the owning document.
2. Patch only the affected section.
3. Record the reason and source stage.
4. Update dependent sections only if needed.
5. Continue from the current stage when possible instead of restarting the full workflow.

Avoid whole-document regeneration unless the baseline direction is wrong.

## Baseline Approval

Before a baseline becomes the source of truth, use `docs/pipeline/BASELINE_APPROVAL.md`.

The approval check should confirm that PRD, policy, screen spec/storyboard, QA scenarios, and TRD are sufficiently clear for the task size. Do not require every artifact for every task.

After PRD and screen-definition baseline are Green or Yellow, Open Design and Technical Planner may proceed in parallel. Both stages must raise Gap Reviews instead of changing baseline documents directly.
## Traceability

For planning-first, L2, L3, QA-heavy, multi-screen, or multi-system work, use `docs/pipeline/TRACEABILITY.md`.

Connect requirements, policies, flows, screens, states, QA scenarios, API/data contracts, TRD sections, and implementation tasks with stable IDs such as `REQ-001`, `SCREEN-001`, `QA-001`, and `API-001`.
## Skill Mapping

Use available skills as implementation helpers, not as competing authorities.

| Need | Preferred Skill Candidate | Fallback |
|---|---|---|
| PRD and planning flow | Qiscus `prd-plan`, `sdlc-studio prd`, `write-spec`, `pm-skills-ko` | Product Planner using templates |
| Screen definition / design handoff | Qiscus `design-plan`, design-auditor Wireframe to Spec | Product Planner + Open Design notes |
| TRD / development plan | `sdlc-studio trd`, Qiscus `dev-plan` | Technical Planner using TRD template |
| Wireframe | `yhassy/wireframe-skill`, `claude-wireframe-skill`, Open Design `wireframe-sketch` | Markdown screen spec or simple HTML sketch |
| QA scenarios | Qiscus `qa-plan`, `pm-skills-ko test-scenarios` | QA Planner using acceptance criteria |
| Figma / design system | `figma-suite`, Figma plugin/MCP when available | DESIGN.md / COMPONENT_SPEC.md handoff |
| Design audit / Korean review | `claude-design-auditor-skill`, Impeccable `critique` / `audit` | Manual visual/a11y/responsive review |

## Install Policy

If a preferred skill is missing on another PC:

1. State which skill is missing and why it is useful for the current task.
2. Ask the user before installing, downloading, or writing outside the project.
3. Prefer project-local install under `.agents/skills/`.
4. Preserve license and notices.
5. Verify the installed skill exposes `SKILL.md` or the expected command route.
6. If installation is declined or blocked, use the documented fallback and report it.

Never silently install a skill.







