# Pipeline Artifact Templates

Use these templates only when an artifact materially reduces risk, supports handoff, or is requested.

After a planning baseline is approved, use patch-only updates. Do not regenerate full documents unless the baseline direction is wrong.

## Repo Context

```md
# Repo Context

## Stack
## Repository Layout
## Commands
## Testing And Verification
## Conventions
## Risks / Unknowns
```

## Service Plan

```md
# Service Plan

## Purpose
## Target Users / Actors
## User Problems
## Service Goals
## MVP Scope
## Non-Goals
## Core User Journeys
## Constraints
## Assumptions
## Success Metrics
## Open Questions
```

## Policy

```md
# Policy

## Policy Scope
## Roles And Permissions
## Business Rules
## Operational Rules
## Limits And Restrictions
## Approval / Review Rules
## Exception Rules
## Compliance / Privacy Notes
## Open Questions
```

## IA

```md
# IA

## Sitemap / Menu Structure
## Navigation Rules
## Screen Groups
## Entry Points
## User Flows
## Permission-Based Visibility
## Empty / Error / Unauthorized Routes
## Open Questions
```

## PRD

```md
# PRD

## Requirement IDs

Use stable IDs such as `REQ-AUTH-001`. Reference related policy, flow, screen, QA, API, data, and task IDs when useful.

## Goal
## Background
## Target Users / Actors
## User Stories
## Functional Requirements
## Non-Functional Requirements
## User Flows
## States And Edge Cases
## Data Requirements
## Permissions / Security / Privacy
## Analytics / Observability
## Non-Goals
## Risks And Assumptions
## Open Questions
## Change Log
```

## Screen List

```md
# Screen List

| ID | Screen | Route / Entry | User Role | Purpose | Related Flow | Priority | Notes |
|---|---|---|---|---|---|---:|---|
```

## Screen Specification

```md
# Screen Specification

## Related IDs

Requirement IDs: `REQ-...`  
Flow IDs: `FLOW-...`  
QA IDs: `QA-...`  
API/Data IDs: `API-...` / `DATA-...`  

## Screen ID
## Screen Name
## Purpose
## Entry Points
## User Roles / Permissions
## Layout Sections
## Fields
## Actions / Buttons
## Validation Rules
## State Rules
## Loading State
## Empty State
## Error State
## Success State
## Modal / Dialog Behavior
## Toast / Message Copy
## Navigation / Transitions
## Analytics Events
## Accessibility Notes
## Open Questions
## Change Log
```

## Storyboard

```md
# Storyboard

## Flow Name
## Actors
## Preconditions

| Step | Screen | User Action | System Response | State Change | Notes |
|---|---|---|---|---|---|

## Branches / Exceptions
## Completion Criteria
## Open Questions
```

## QA Scenarios

```md
# QA Scenarios

## QA IDs

Use stable IDs such as `QA-LOGIN-001`. Reference related REQ, SCREEN, STATE, API, and DATA IDs.

## Scope
## Test Data
## Normal Scenarios
## Edge Cases
## Permission Cases
## Validation Cases
## Error / Failure Cases
## Regression Cases
## Non-Functional Checks
## Traceability To PRD / Screen Spec
## Open Questions
```

## TRD

```md
# TRD

## Technical IDs

Use stable IDs such as `API-AUTH-001`, `DATA-USER-001`, and `TASK-AUTH-001`. Reference related REQ, SCREEN, STATE, and QA IDs.

## Goal
## Source Documents
## Existing Context
## Affected Areas
## Architecture Decision
## Data Model
## API / Integration Contracts
## Frontend Architecture
## Backend Architecture
## Auth / Permissions
## Security / Privacy / Performance
## Migration / Rollback
## Observability
## Dependencies / Open-Source Candidates
## Risks And Tradeoffs
## Verification Strategy
## Change Log
```

## Gap Review

```md
# Gap Review

## Source Stage
Design / QA / TRD / Implementation / User

## Gap Type
Missing / Conflict / Ambiguous / Infeasible / Unverifiable / Out of scope

## Affected Baseline Document
## Affected Section
## Finding
## Impact
## Recommended Patch
## Harness Decision
Green / Yellow / Red / Blocked
```

## Change Request

```md
# Change Request

## Request Source
## Requested Change
## Reason
## Affected Documents
## Affected Screens / APIs / Tests
## Scope Impact
## Risk
## Decision
## Applied Patch Summary
```

## Decision Log

```md
# Decision Log

| Date | Decision | Source | Affected Document | Reason | Impact | Status |
|---|---|---|---|---|---|---|
```

## Implementation Plan

```md
# Implementation Plan

## Scope
## Steps
## Files / Components Likely Affected
## Tests To Add Or Update
## Commands To Run
## Rollback / Migration Notes
## Handoff To gstack
```

## Execution Readiness Review

```md
# Execution Readiness Review

## Verdict
Green / Yellow / Red / Blocked

## Reason
## What Is Ready
## Missing Or Risky
## Assumptions Accepted By Harness
## Required Changes Before Implementation
## Handoff To gstack
## Verification Criteria
```

## Traceability Matrix

```md
# Traceability Matrix

| Requirement | Policy | Flow | Screen / State | QA Scenario | API / Data / TRD | Implementation Task | Status |
|---|---|---|---|---|---|---|---|
| REQ-001 | POL-001 | FLOW-001 | SCREEN-001 / STATE-001 | QA-001 | API-001 / DATA-001 | TASK-001 | Planned |
```


## QA Execution Report

```md
# QA Execution Report

## Source QA Scenarios
## Environment
## Build / Version
## Test Data
## Summary
Pass / Fail / Blocked

## Results

| QA ID | Scenario | Related IDs | Result | Evidence | Notes |
|---|---|---|---|---|---|
| QA-001 |  | REQ-001 / SCREEN-001 / API-001 | Pass / Fail / Blocked |  |  |

## Bugs / Regressions Found
## Baseline Gaps Found
## Recommended Decision
Green / Yellow / Red / Blocked
```

