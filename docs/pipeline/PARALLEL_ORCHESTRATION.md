# Parallel Agent Orchestration

Use this reference only when the user explicitly asks Harness to delegate work to multiple agents, sub-agents, or parallel workers.

Harness remains the commander. Agents are bounded workers. The approved baseline documents remain the source of truth.

## Core Rule

Parallel work is allowed only after Harness confirms:

- the project root
- required skill availability
- task independence
- write-scope separation
- baseline ownership
- integration review path

If any item is unclear, do not dispatch agents. Ask the user or keep the work inline.
Use `CLARIFICATION_GATE.md` for any material ambiguity before dispatch.

## Parallel-Safe Check

Before delegation, answer:

```text
Parallel-safe decision:
- Project root:
- User explicitly requested parallel agents: yes / no
- Independent tasks:
- Shared files or baseline artifacts:
- Blocking dependencies:
- Required skills checked:
- Integration review owner: Harness
- Verdict: parallel / inline / blocked
```

Choose `parallel` only when tasks can proceed without stepping on the same files or changing the same baseline document.

## Agent Work Order

Every delegated agent must receive a complete work order:

```text
Agent work order
- Project root:
- Allowed write scope:
- Do-not-touch paths:
- Task objective:
- Inputs:
- Required skills:
- Skill availability result:
- Output contract:
- Verification command:
- Stop conditions:
```

The work order must be concrete. Do not send agents to "look around and decide what to do" unless the task is explicitly read-only investigation.
If the work order cannot be made concrete, Harness must ask the user or narrow the task before delegation.

## Write Scope Rules

- Assign each implementation agent a disjoint write scope.
- Assign one owner for each baseline artifact.
- Read-only reviewers may inspect any relevant file but must not patch files.
- If an agent discovers it needs a file outside its write scope, it must stop and report the need to Harness.
- If two agents need the same file, Harness must serialize the work or make one agent read-only.

## Baseline Artifact Rules

Baseline documents include PRD, policy, IA, screen spec, storyboard, QA scenarios, TRD, implementation plan, traceability matrix, and decision log.

- No two agents may edit the same baseline artifact in parallel.
- Product Planner owns PRD, policy, IA, screen spec, and storyboard.
- QA Planner owns QA scenarios.
- Technical Planner owns TRD and implementation plan.
- Harness owns cross-document decisions and conflict resolution.
- Agents that do not own a baseline artifact must submit a Gap Review instead of editing it.

## Skill Gate For Delegated Agents

Each agent must inherit the Skill Availability Gate.

Before work begins, Harness must tell the agent:

- which skills are required
- which locations were checked
- whether each skill is available
- whether fallback is approved

If a required skill is missing and fallback is not approved, the agent must not proceed.

## Clarification Gate For Agents

Delegated agents must not resolve material ambiguity by guessing.

Agents must stop and return a clarification request when:

- project root, target folder, file ownership, or write scope is unclear
- required skill, fallback, dependency, credential, or external access is unclear
- product behavior, policy, permissions, screen states, API/data behavior, QA criteria, or release risk is unclear
- the work order conflicts with baseline documents or another agent's output

Harness decides whether to ask the user, approve a Yellow assumption, patch the baseline, or serialize the work.

## Research To Open Design Delegation

When Research and Open Design are delegated to different agents:

- Research agent must produce the Design Research Handoff Packet from `DESIGN_RESEARCH_HANDOFF.md`.
- Open Design agent must verify the packet exists before starting design.
- Open Design agent must not treat raw links as a completed handoff.
- If the packet is missing, insufficient, or contradictory, Open Design agent must stop and report back to Harness.
- Harness decides whether to rerun Research, ask the user, approve a skip, or patch the baseline.

## Conflict Review

After agents finish, Harness must review:

- whether all outputs used the approved project root
- whether write scopes were respected
- whether any baseline artifact was changed by the wrong owner
- whether requirements, design, TRD, QA, and implementation conflict
- whether any Gap Review requires a baseline patch
- whether verification results support final reporting

If conflicts exist, Harness decides whether to patch, serialize follow-up work, ask the user, or block.

## Integration Report

For substantial parallel work, Harness should summarize:

```text
Parallel integration report:
- Agents dispatched:
- Work scopes:
- Outputs received:
- Conflicts found:
- Baseline patches needed:
- Verification run:
- Final decision: Green / Yellow / Red / Blocked
```

Keep the report concise unless the user needs handoff-quality documentation.

## Stop Conditions

Stop and ask Harness or the user when:

- project root is uncertain
- required skill is missing without approved fallback
- write scope is insufficient
- another agent edited the same file or baseline artifact
- the task requires credentials, network access, downloads, destructive actions, or writes outside the project
- the baseline is missing, conflicting, technically infeasible, or unverifiable
- the agent would need to guess a material decision instead of using Clarification Gate
