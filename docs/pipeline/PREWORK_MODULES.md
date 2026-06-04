# Pre-Work Internal Modules

These are internal workflow modules inside the Harness pipeline. They are not separate commanders, and they are not assumed to be installed Codex skills.

Harness selects the smallest useful chain before Product Planning, Open Design, Impeccable, Technical Planning, or gstack begins substantial work.

For L2/L3 work, these modules are governed by `STAGE_GATES.md`. Harness may choose the smallest useful artifact set, but it must not silently skip Planning, Research, Design, Development, or QA gates.

## Module Summary

| Module | Use When | Main Output |
|---|---|---|
| `repo-context-bootstrap` | Existing repo context, commands, framework, architecture, or tests are unknown | `REPO_CONTEXT.md` when useful |
| `brainstorm-to-product-brief` | The idea is raw, scattered, or has multiple possible directions | `PRODUCT_BRIEF.md` when useful |
| `problem-discovery-interview` | User, problem, desired outcome, constraints, success metrics, or non-goals are unclear | `DISCOVERY_BRIEF.md` when useful |
| `service-policy-planner` | Business rules, permissions, operating policy, restrictions, or admin/user rules are required | `POLICY.md` when useful |
| `ia-and-screen-inventory` | Navigation, menu structure, screen list, or user flow inventory is needed | `IA.md` and/or `SCREEN_LIST.md` when useful |
| `product-requirements-architect` | A feature needs flows, states, permissions, edge cases, and testable acceptance criteria | `PRD.md` and/or `ACCEPTANCE_CRITERIA.md` when useful |
| `screen-definition-planner` | Korean-style screen specification / screen planning document, storyboard, screen states, fields, actions, validation, or messages are needed | `SCREEN_SPEC.md` and/or `STORYBOARD.md` when useful |
| `design-research-benchmark` | UI/UX quality matters before Open Design or Impeccable work | `DESIGN_RESEARCH_BRIEF.md` or inline Research Gate synthesis |
| `qa-scenario-planner` | QA scenarios should be prepared before implementation | `QA_SCENARIOS.md` when useful |
| `solution-architecture-planner` | Implementation touches architecture, data, APIs, auth, jobs, integrations, dependencies, or migrations | `TRD.md`, `TECH_SPEC.md`, and/or `IMPLEMENTATION_PLAN.md` when useful |
| `baseline-gap-review` | A downstream stage finds missing, conflicting, ambiguous, infeasible, or unverifiable baseline content | targeted patch request |
| `execution-readiness-gate` | Non-trivial implementation is about to start | `READINESS_REVIEW.md` when useful |

## Planning Depth

- Level 0 Direct: Harness -> gstack -> Harness verification.
- Level 1 Light: Harness -> short brief or gap review -> gstack -> Harness verification.
- Level 2 Feature Planning: Harness -> Stage Gates -> discovery -> service policy/IA if needed -> requirements -> screen definition if needed -> Research Gate -> Design Gate if user-visible -> QA scenario if needed -> technical plan if needed -> readiness gate -> gstack -> QA Gate -> verification.
- Level 3 Full Product Planning: add repo context first when an existing repo is involved, create a planning baseline, use patch-only updates after baseline approval, and use the full chain only for new products, MVPs, major features, data models, or high-risk changes.

## Module Triggers

Use `service-policy-planner` when the feature has business rules, permission differences, approval rules, pricing/billing rules, reservation/cancellation rules, operational limits, or compliance expectations.

Use `ia-and-screen-inventory` when the work affects navigation, sitemap, menu structure, route structure, user flows, or screen count.

Use `screen-definition-planner` when design or development needs screen-by-screen definitions, field lists, button actions, validations, messages, loading/empty/error/success states, modal behavior, or storyboard transitions.

Use `design-research-benchmark` before Open Design when UI/UX quality matters. It must search, collect, and synthesize relevant references unless Harness records an approved Research Gate skip.
For substantial Open Design work, the module must produce a Design Research Handoff Packet or `DESIGN_RESEARCH_BRIEF.md`; raw links alone are not enough.

Use `qa-scenario-planner` when acceptance criteria must become executable QA scenarios, especially for permissions, policy, edge cases, regression risk, and state-heavy screens.

Use `baseline-gap-review` whenever Design, QA, Technical Planning, or gstack finds a missing, conflicting, ambiguous, infeasible, or unverifiable part of the baseline.

## No-Go Conditions

Do not start substantial implementation when:

- The product goal or target user is unclear.
- Required Stage Gates are missing or silently skipped.
- MVP scope and non-goals are missing.
- Policy, permission, or operational rules are undefined where they affect behavior.
- Screen-definition details are missing for UI-heavy work.
- Acceptance criteria are not testable.
- QA scenarios are missing for high-risk flows.
- Technical feasibility or repo context is materially unknown.
- Verification commands are unknown and were not investigated.

## Patch-Only Rule

After baseline approval, do not rerun the whole planning chain for every downstream finding.

Use `baseline-gap-review`, patch the owning document, update dependent sections only when needed, and continue from the current stage whenever safe.


