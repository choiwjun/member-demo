# Baseline Approval

Use this checklist before a planning-first baseline becomes the source of truth.

Do not require every section for every task. Apply the smallest checklist that matches the artifact set in use.

## Baseline Approval Rule

A baseline is approved when Harness can answer:

- What is being built?
- Who is it for?
- What is in scope and out of scope?
- Which policies, permissions, states, and edge cases affect behavior?
- Which screens, APIs, QA scenarios, and implementation areas are affected?
- How will completion be verified?

If these cannot be answered, mark the baseline `Red` or `Blocked`. If remaining uncertainty is low-risk and reversible, mark it `Yellow` with explicit assumptions.

## PRD Approval

Approve `PRD.md` only when it includes:

- goal and background
- target users / actors
- MVP scope and non-goals
- user stories or primary flows
- functional requirements
- states and edge cases
- permissions/security/privacy notes when relevant
- data requirements or data assumptions
- testable acceptance criteria
- open questions classified as Green / Yellow / Red / Blocked

## Policy Approval

Approve `POLICY.md` only when behavior-changing rules are explicit:

- roles and permissions
- business rules
- operational limits
- approval/review rules
- exception rules
- user-visible messages or policy-driven restrictions

## Screen Spec Approval

Approve `SCREEN_SPEC.md` or `STORYBOARD.md` only when key screens define:

- purpose and entry points
- user roles / permissions
- layout sections
- fields and validation
- actions and system responses
- loading, empty, error, success, and unauthorized states
- modal/dialog behavior
- navigation and transitions
- analytics/accessibility notes when relevant

## QA Approval

Approve `QA_SCENARIOS.md` only when it covers:

- normal scenarios
- edge cases
- permission cases
- validation cases
- error/failure cases
- regression cases
- traceability to PRD requirements and screen states

## TRD Approval

Approve `TRD.md` only when it includes:

- source documents
- affected areas
- architecture decision
- data model
- API/integration contracts
- auth and permission handling
- migration/rollback when relevant
- security/privacy/performance notes
- verification strategy
- known risks and tradeoffs

## Design/TRD Parallel Rule

After PRD and screen-definition baseline are Green or Yellow, Open Design and Technical Planner may proceed in parallel.

Parallel work is allowed when:

- product scope is stable enough
- screen purposes and key states are known
- technical feasibility is not materially unknown
- both stages agree to raise Gap Reviews instead of changing baseline documents directly

Parallel work is not allowed when:

- core flow is undecided
- policy or permissions are undefined
- screen states are missing for critical flows
- API/data model feasibility is a major unknown

## Patch vs Scope Change Check

Before approving a patch, confirm whether it is a clarification or a scope change.

A patch can proceed when it only clarifies or completes the approved baseline.

User approval is usually required when the change affects MVP scope, non-goals, pricing/business policy, permission model, primary flow, data ownership, security/privacy/compliance risk, delivery timeline, or release risk.
## Readiness Result

Use one of:

- Green: baseline is ready.
- Yellow: proceed with recorded assumptions and follow-up checks.
- Red: patch required before downstream work.
- Blocked: user input, credentials, external access, or approval is required.

