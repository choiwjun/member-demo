# Harness Final Decision

Use this as the single final reporting standard for substantial work.

Harness owns the final decision. Specialist roles, delegated agents, design routes, QA execution, and implementation checks provide evidence, but Harness decides whether the result is Green, Yellow, Red, or Blocked.

## When To Use

Use this for:

- L2/L3 work
- planning-first work
- design-heavy work
- development-heavy work
- QA-heavy work
- parallel agent work
- release-relevant work
- any task where gates were skipped, blocked, or completed with assumptions

For L0/L1 work, keep the final response short, but do not claim unverified checks passed.

## Final Decision Template

```text
Harness final decision:
- Project root:
- User goal:
- Task classification:
- Planning Gate:
- Research Gate:
- Design Research Handoff:
- Design Gate:
- Development Gate:
- QA Gate:
- Parallel agents:
- Skills checked:
- Missing skills / fallbacks:
- Evidence used:
- Assumptions accepted:
- Clarifications asked:
- Verification run:
- Checks skipped:
- Baseline patches:
- Remaining risks:
- Decision: Green / Yellow / Red / Blocked
```

## Decision Meanings

- `Green`: required gates passed, verification supports the result, and no material unresolved risk remains.
- `Yellow`: work can proceed or be accepted with recorded assumptions, follow-up checks, or low-risk limitations.
- `Red`: patch, rework, or additional verification is required before the result should be accepted.
- `Blocked`: user input, approval, credentials, network access, missing skill, missing source, or external access is required.

## Required Evidence

Harness must not report Green unless the relevant evidence exists:

- Working Root Gate result
- Skill Availability Gate result when required
- Stage gate ledger for L2/L3 work
- Design Research Handoff result for substantial Open Design work
- Clarification decisions or accepted assumptions
- QA or verification evidence when checks are available
- missing checks and skipped gates with reasons

## Parallel Work Reporting

When agents were used, include:

- agents dispatched
- work scopes
- outputs received
- conflicts found
- baseline patches needed
- verification run
- final integration decision

Do not treat agent completion as verification. Harness must review outputs and evidence.

## Skip Reporting

If any gate or check was skipped, include:

- what was skipped
- why it was skipped
- who approved the skip
- risk created by the skip
- follow-up if needed

Silent skipping is not allowed.

## Short Form

When the user does not need a full report, Harness may use:

```text
Decision: Green / Yellow / Red / Blocked
Evidence: [brief evidence]
Skipped: [none or reason]
Remaining risk: [none or risk]
```

The short form must still be truthful and evidence-backed.
