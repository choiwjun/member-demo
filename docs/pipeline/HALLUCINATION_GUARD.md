# Hallucination Guard

Use this reference to prevent unverified claims during planning, design, QA, technical planning, implementation, and final reporting.

The goal is not to eliminate all uncertainty. The goal is to make uncertainty visible and keep unverified claims out of decisions.

## Core Rule

Do not present guesses as facts.

Before making claims about files, APIs, dependencies, tests, skills, external facts, product decisions, or user-visible behavior, verify them from one of:

- user request
- approved baseline document
- local file or code search
- command output
- test/build/lint/QA result
- official or primary source

If a claim is not verified, label it as an assumption, unknown, blocked, or not verified.

## Evidence Labels

Use these labels in notes, handoffs, and final responses when the task is substantial:

| Label | Meaning |
|---|---|
| Confirmed | Verified from local files, approved documents, command output, or primary source |
| Assumption | Reasonable but not directly verified |
| Unknown | Not enough evidence yet |
| Blocked | Cannot verify without user input, credentials, network, install approval, or external access |
| Verified | Check was run and passed |
| Not Verified | Check was not run; reason must be stated |

## Required Behavior

- Do not invent files, APIs, commands, packages, routes, schemas, skills, tests, or product decisions.
- Check local files before referencing them.
- Check current tool/session/project skill availability before claiming a skill was used.
- Use official or primary sources for external technical facts when current accuracy matters.
- Do not claim tests, builds, lint, QA, screenshots, or deploy checks passed unless they were run.
- Do not silently fill missing requirements. Raise Gap Review or label the assumption.
- Do not silently answer material unknowns yourself. Use `CLARIFICATION_GATE.md` when user confirmation is needed.
- Do not cite a document, requirement ID, screen ID, QA ID, API ID, or source unless it exists or is explicitly being proposed.
- Do not use confident wording for unresolved scope, policy, permissions, security, data, or release decisions.

## Source Of Truth Priority

When sources conflict, use this order:

1. User goal and explicit user decisions
2. Harness decision
3. Approved baseline planning documents
4. Current codebase and repository state
5. Test/build/lint/QA output
6. Official or primary external documentation
7. Research synthesis
8. Model inference

Model inference is the lowest-priority input and must be labeled when not verified.

## Evidence-First Work

For substantial work, keep a short evidence trail:

```text
Evidence:
- PRD.md: REQ-001
- SCREEN_SPEC.md: SCREEN-001
- QA_SCENARIOS.md: QA-001
- Command: npm test

Assumptions:
- Admin role exists but current permission model is not documented.

Not verified:
- Visual QA was not run because no dev server is available.
```

## Before Final Response

For substantial tasks, final reporting should include:

- evidence used
- assumptions made
- verification run
- checks skipped and why
- missing skills or fallbacks used

For small tasks, keep the response short, but do not claim unrun checks passed.

## Gap Review Trigger

Raise Gap Review when a missing fact affects:

- product scope
- policy or permissions
- screen states
- data/API contract
- security/privacy/compliance
- QA pass/fail criteria
- release readiness

Do not hide these as implementation details.
If the missing fact requires a user decision, use Clarification Gate before proceeding.

## External Skill Claims

Do not claim that Qiscus, sdlc-studio, wireframe-skill, design-auditor, Impeccable, gstack, Superpowers, or any other skill was used unless it is available in the current session or project and was actually invoked or followed.

If a skill is missing, use `INSTALL_SKILLS.md` for approval-based installation or state the fallback.
