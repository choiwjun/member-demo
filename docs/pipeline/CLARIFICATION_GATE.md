# Clarification Gate

Use this gate whenever Harness, a delegated agent, or a workflow role is unsure about a decision that could affect product direction, scope, files, implementation, QA, cost, credentials, external access, or user-visible behavior.

This is a hard gate. Do not silently resolve material ambiguity by guessing.

## Core Rule

Ask the user before proceeding when the missing information changes what should be built, where work should happen, which files may be edited, which skill or fallback may be used, how quality will be judged, or whether a risky action is allowed.

Proceed with an assumption only when the uncertainty is low-risk, reversible, local to implementation details, and does not affect user-visible behavior, baseline documents, security, data, QA coverage, or delivery risk.

## Must Ask Conditions

Harness or an agent must stop and ask when any of these are unclear:

- project root, workspace, repository, branch, target app, or target environment
- user goal, MVP scope, non-goals, or success criteria
- target users, roles, permissions, policy, pricing, payments, approvals, or operational rules
- screen purpose, screen state, primary flow, empty/error/success behavior, or UX copy that affects user decisions
- whether to create, overwrite, delete, move, rename, or edit a file outside the assigned scope
- whether to install a skill, plugin, package, dependency, or external tool
- whether to use a fallback when a required skill, tool, command, credential, or source is missing
- architecture, data model, API contract, migration, auth, security, privacy, or compliance behavior
- QA pass/fail criteria, release readiness, or whether to skip available verification
- parallel agent ownership, overlapping write scopes, or conflicting outputs
- any action that requires credentials, network access, destructive changes, writes outside the project, or user approval

## Do Not Ask Conditions

Harness may proceed without asking when all are true:

- the uncertainty is low-risk and reversible
- the choice follows existing project patterns
- the change is inside the approved project root and write scope
- the choice does not alter product scope, baseline documents, permissions, data, security, QA coverage, or release risk
- the assumption is recorded when the work is L2/L3 or substantial

## Assumption Budget

Use assumptions sparingly.

Allowed assumption:

```text
Assumption: Use the existing button style from `Button.tsx` for this new secondary action because the task is UI-local and reversible.
```

Not allowed assumption:

```text
Assumption: Admins can approve refunds because that seems likely.
```

The second example changes policy and permission behavior, so it requires a user question or a baseline patch.

## Question Format

Ask concise, decision-oriented questions. Prefer one question at a time unless the user explicitly asks for a batch.

Use this format:

```text
Clarification needed:
- Decision:
- Why it matters:
- Options:
- Recommended option:
- Blocking: yes / no
```

If the decision blocks safe progress, stop after asking. If the decision is non-blocking, continue only with an explicit Yellow assumption and note what will be revisited.

## Agent Rule

Delegated agents must not invent answers to unclear work orders.

If an agent hits ambiguity, it must return:

```text
Clarification request:
- Work order:
- Missing decision:
- Why this blocks or changes scope:
- Suggested options:
- Files affected:
```

Harness decides whether to ask the user, patch the baseline, serialize follow-up work, or approve a Yellow assumption.

## Relationship To Other Gates

- Working Root Gate handles root ambiguity.
- Skill Availability Gate handles missing skills and fallback approval.
- Five Stage Gates handle planning, research, design, development, and QA readiness.
- Parallel Agent Gate handles delegation and write-scope ambiguity.
- Clarification Gate handles material uncertainty inside any of those gates.

When in doubt, use Clarification Gate instead of silently guessing.
