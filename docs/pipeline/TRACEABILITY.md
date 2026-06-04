# Traceability Rules

Use lightweight IDs to connect planning, screen design, QA, TRD, and implementation.

Do not over-apply IDs to tiny tasks. Use them for planning-first, L2, L3, QA-heavy, multi-screen, or multi-system work.

## ID Prefixes

| Prefix | Meaning | Example |
|---|---|---|
| `REQ` | PRD requirement | `REQ-AUTH-001` |
| `POL` | Policy or business rule | `POL-BOOKING-001` |
| `FLOW` | User or system flow | `FLOW-ONBOARD-001` |
| `SCREEN` | Screen or route | `SCREEN-LOGIN-001` |
| `STATE` | Screen/system state | `STATE-LOGIN-ERROR-001` |
| `QA` | QA scenario or test case | `QA-LOGIN-001` |
| `API` | API or integration contract | `API-AUTH-LOGIN-001` |
| `DATA` | Data model or entity | `DATA-USER-001` |
| `TASK` | Implementation task | `TASK-AUTH-001` |

## Minimum Trace Chain

For substantial work, each important requirement should trace like this:

```text
REQ -> SCREEN/STATE -> QA -> API/DATA/TRD -> TASK
```

Example:

```text
REQ-BOOKING-001
-> SCREEN-BOOKING-CREATE-001
-> STATE-BOOKING-CONFLICT-001
-> QA-BOOKING-CONFLICT-001
-> API-BOOKING-CREATE-001
-> TASK-BOOKING-API-001
```

## Rules

- IDs are stable once assigned.
- Do not renumber IDs just to make lists prettier.
- Mark removed IDs as deprecated instead of reusing them.
- Gap Reviews should reference affected IDs.
- QA scenarios should reference PRD and screen/state IDs.
- TRD should reference PRD, API, DATA, and affected screen/state IDs.
- Implementation plans should reference requirement and TRD IDs when useful.

## Traceability Table Template

```md
| Requirement | Screen / State | QA Scenario | API / Data / TRD | Implementation Task | Status |
|---|---|---|---|---|---|
| REQ-001 | SCREEN-001 / STATE-001 | QA-001 | API-001 / DATA-001 | TASK-001 | Planned |
```
