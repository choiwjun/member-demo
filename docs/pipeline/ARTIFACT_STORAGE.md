# Artifact Storage

Use this reference to decide where feature planning documents live and how much documentation is enough.

## Feature Folder Rule

For feature-level artifacts, use:

```text
docs/features/[slug]/
  README.md
  PRD.md
  SCREEN_SPEC.md
  QA_SCENARIOS.md
  TRD.md
  TRACEABILITY_MATRIX.md
  DECISION_LOG.md
  QA_EXECUTION.md
```

Use lowercase kebab-case for `[slug]`, for example:

```text
docs/features/reservation-management/
docs/features/admin-user-approval/
docs/features/payment-refund-flow/
```

## Template Folder

Reusable starter files live in:

```text
docs/features/_template/
```

Copy only the files needed for the current task.

## Sample Folder

Example output lives in:

```text
docs/features/sample-reservation/
```

Use samples for orientation. Do not treat them as product requirements.

## Change Log Rule

Use local document change logs for small changes that affect only one artifact.

Use `DECISION_LOG.md` when:

- the change affects more than one artifact
- a Gap Review is accepted
- the change affects scope, policy, permission, data, API, QA, or delivery risk
- a Yellow assumption is accepted by Harness
- the decision should be reusable across sessions

Do not duplicate long change history in every document. Prefer a short local Change Log plus a central `DECISION_LOG.md` for cross-document decisions.

## L0-L3 Minimum Artifacts

| Level | Minimum Artifact | Optional Artifact | Avoid |
|---|---|---|---|
| L0 Direct | none | final response summary | PRD, TRD, design docs |
| L1 Light | inline brief | one small note in feature README | full baseline package |
| L2 Standard | only the needed baseline docs | PRD, SCREEN_SPEC, QA_SCENARIOS, TRD, trace matrix | every template by default |
| L3 Full Gate | PRD + SCREEN_SPEC + QA_SCENARIOS + TRD + TRACEABILITY_MATRIX | SERVICE_PLAN, POLICY, IA, DECISION_LOG, QA_EXECUTION | implementation before baseline readiness |

## File Ownership

- Product Planner owns PRD, POLICY, IA, SCREEN_SPEC, STORYBOARD.
- QA Planner owns QA_SCENARIOS.
- Technical Planner owns TRD and implementation plan.
- gstack owns QA_EXECUTION or QA_REPORT after execution.
- Harness owns DECISION_LOG when decisions cross roles or documents.
