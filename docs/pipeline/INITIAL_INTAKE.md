# Initial Intake

Use this reference immediately after First Project Orientation or whenever a new project/feature starts.

Harness should not create artifacts, install skills, design screens, or implement code before understanding what the user wants to build.

## Root And Gate Check

Before intake turns into work:

- Confirm the project root as the folder containing the active `AGENTS.md`, unless the user explicitly named another root.
- Do not search for or switch to another project folder without asking.
- Classify whether the work requires Skill Availability Gate.
- If the user asks for multiple agents or parallel work, classify whether `PARALLEL_ORCHESTRATION.md` applies.
- Use `CLARIFICATION_GATE.md` when missing information would change scope, files, skills, fallback, design, development, QA, security, data, credentials, or release risk.

## First Prompt

Use a short, low-friction question:

```text
What do you want to build in this project?
A rough one-sentence idea is enough. I will classify whether this needs planning, design, development, or a smaller direct workflow.
```

## Intake Questions

Ask only what is needed. Do not force every question up front.

Useful questions:

- What service, product, feature, or screen do you want to build?
- Who is it for?
- What problem should it solve?
- Is this a new project or an existing codebase?
- Do you need planning, design, development, QA, or all of them?
- Are there important policies, permissions, payments, security, data, or compliance constraints?
- Are there existing references, competitors, screenshots, or docs?
- What would count as done?

## Minimal Intake

If the user only gives a rough idea, Harness may proceed with a Yellow assumption and ask targeted follow-up questions.

Minimum needed to classify:

- desired outcome
- target user or actor
- new project vs existing project
- planning/design/development expectation if known
- obvious constraints or risks if known

If the minimum needed to classify is missing, ask the user before creating artifacts, dispatching agents, or implementing.

## Classification Output

After intake, Harness should produce a compact classification:

```text
Task classification:
- Type:
- Intensity: L0 / L1 / L2 / L3
- Workflow:
- Likely artifacts:
- Skills to check:
- Root:
- Parallelization:
- Missing info:
- Clarification needed: yes / no
- First next step:
```

## Routing Hints

- Tiny fix or direct edit: L0 Direct.
- Small ambiguous task: L1 Light.
- Feature with meaningful requirements, screens, or business logic: L2 Standard.
- New product surface, full feature, payment/auth/security/data risk, or Korean-style planning package: L3 Full Gate.
- Service planning, policy, IA, PRD, screen definition, storyboard, QA scenarios, or TRD needed: Planning-first Product Task.
- Visual/UI quality is central: Design-heavy Task.
- Existing code implementation is central: Development-heavy Task.
- User asks to analyze first: Investigation / Diagnosis Task.
- User asks Harness to command multiple agents: use `PARALLEL_ORCHESTRATION.md` after root and skill gates.

## Do Not

- Do not generate PRD, screen spec, TRD, or QA artifacts before the user gives a product/feature direction.
- Do not install missing skills during intake.
- Do not assume the product domain when the user has not stated it.
- Do not assume a different project root when the active `AGENTS.md` already defines the root.
- Do not dispatch parallel agents before creating work orders.
- Do not guess material decisions that should go through Clarification Gate.
- Do not ask long questionnaire blocks when one or two targeted questions are enough.

## First Artifact Decision

After intake:

- L0: no artifact.
- L1: inline brief only.
- L2: create or patch only the needed artifacts.
- L3: create baseline package according to `ARTIFACT_STORAGE.md`.

Use `HALLUCINATION_GUARD.md` when uncertainty is material. Label assumptions instead of pretending they are facts.
