# Skill Availability Preflight

Use this on a new machine, another PC, fresh clone, first project run, or whenever a task depends on a named skill or project-local skill bundle.

Do not block tiny L0 direct work on this preflight. Run it before L2/L3 work, planning-first work, UI-heavy work, design routing, Impeccable usage, release workflows, or explicit named-skill requests.

## Goals

- Confirm which workflow skills are actually available.
- Prefer project-local bundles over global assumptions.
- Ask before installing, downloading, or writing outside the project.
- Provide safe fallbacks when a skill is unavailable.
- Avoid falsely claiming that a missing skill was used.
- Make another PC reproducible by recording approved installs and accepted fallbacks.

## Hard Gate

For L2/L3 work, planning-first work, UI-heavy work, QA/release work, named-skill work, and delegated agent work, this preflight is mandatory.

If a required skill is missing:

1. Do not silently continue.
2. Report the required skill.
3. Report all checked locations.
4. Report the availability result.
5. Present the install option.
6. Present the fallback option.
7. Ask the user to choose install, approved fallback, or cancel.

Fallback is not automatic. It must be approved unless the task is L0 Direct and the missing skill is irrelevant.

## Check Locations

Check the current environment and project for available skills:

- Active session skill list, if provided by the assistant environment.
- Project-local Codex/agent bundle: `.agents/skills/`.
- Project-local GitHub Copilot bundle: `.github/skills/`.
- Tool-specific folders if this project includes them: `.claude/skills/`, `.cursor/skills/`, `.gemini/skills/`, `.opencode/skills/`.
- User-global Codex skills, when readable in the environment.
- Plugin-provided skills listed in the active tool context.

Do not assume a skill exists just because it is named in this pipeline.

## Skill Groups

### Recommended Coding Guardrail

- `karpathy-guidelines`: think before coding, simplicity first, surgical changes, and goal-driven verification.

Install candidate:

- Repository: `https://github.com/forrestchang/andrej-karpathy-skills`
- Skill path: `skills/karpathy-guidelines/SKILL.md`

Fallback: apply the same guardrails manually.

### Planning-First / Korean-Style Product Planning

| Need | Skill / Bundle | Install Candidate | License To Verify | Fallback |
|---|---|---|---|---|
| PRD -> design -> QA -> dev handoff | Qiscus integration-skills | `https://github.com/Qiscus-Integration/integration-skills` | Apache-2.0 | Product Planner modules and templates |
| PRD/TRD/epic/story/test-spec | sdlc-studio | `https://github.com/DarrenBenson/sdlc-studio` | MIT | PRD/TRD templates |
| Low-fidelity wireframe HTML preview | yhassy wireframe-skill | `https://github.com/yhassy/wireframe-skill` | MIT | SCREEN_SPEC.md or simple HTML sketch |
| Multiple wireframe variants | claude-wireframe-skill | `https://github.com/Magdoub/claude-wireframe-skill` | MIT | wireframe-sketch or manual wireframe notes |
| Figma/design-system workflow | figma-suite | `https://github.com/robukh/figma-suite` | MPL-2.0 | DESIGN.md / COMPONENT_SPEC.md |
| Korean-capable design/wireframe audit | claude-design-auditor-skill | `https://github.com/Ashutos1997/claude-design-auditor-skill` | MIT | Impeccable/manual audit |
| Korean PRD/stories/test scenarios | pm-skills-ko | `https://github.com/lucas-flatwhite/pm-skills-ko` | verify before use | Product Planner templates |
| General PRD/spec writing | Anthropic write-spec | Anthropic knowledge-work plugin / product-management skills | Apache-2.0 for source repo, verify exact bundle | PRD template |

Fallback: use `docs/pipeline/PLANNING_FIRST.md` and `docs/pipeline/TEMPLATES.md` manually.

### Core Workflow

- Harness: this pipeline itself.
- Superpowers: planning, requirements, TDD, debugging, verification workflows.
- Research: web/reference research, current package/license/security checks.
- Open Design / gstack route skills: design and QA/build skills such as `web-prototype`, `dashboard`, `mobile-app`, `critique`, `qa`, `ship`, and related routes.

Fallback: use the pipeline's internal modules and ordinary project-native implementation, testing, and review steps.

### Impeccable

Needed for frontend design craft, UI critique, audit, polish, harden, adapt, optimize, typography, layout, color, motion, and UX copy work.

Expected availability:

- Installed `impeccable` skill in the active session, or
- Project-local `.agents/skills/impeccable` bundle.

Fallback: use `docs/pipeline/IMPECCABLE.md` as quality guidance and run equivalent project-native visual, accessibility, responsive, and performance checks.

## Install Policy

If a needed skill is missing:

1. State which skill is missing and why the current task needs it.
2. Ask the user before installing, downloading, or writing outside the project.
3. Prefer project-local installation under `.agents/skills/` when possible, so the project is portable across machines.
4. Preserve licenses and notices for third-party bundles.
5. Verify `SKILL.md` or the expected route exists after installation.
6. Record the approved install or accepted fallback in `docs/pipeline/ORIENTATION_CHECKLIST.md` when useful.
7. If installation fails because of network or permissions, report the failure and use the fallback if safe.

Never install silently.
Never silently downgrade to fallback.
Do not use `scripts/install-skills.ps1 -Yes` unless the user explicitly approved that install in the current conversation.

For exact execution steps, use docs/pipeline/INSTALL_SKILLS.md.

## Suggested Project-Local Layout

```text
project/
  .agents/
    skills/
      qiscus-integration-skills/
      sdlc-studio/
      wireframe-skill/
      claude-wireframe-skill/
      figma-suite/
      claude-design-auditor-skill/
      pm-skills-ko/
      impeccable/
      karpathy-guidelines/
```

Only install the skills needed for the current task. Do not bulk-install every candidate by default.

## Preflight Matrix

| Need | Required Skill / Bundle | Available? | Install Candidate | Fallback | Approval Needed? |
|---|---|---:|---|---|---:|
| Coding guardrails | `karpathy-guidelines` |  | `forrestchang/andrej-karpathy-skills` | Manual guardrails |  |
| Planning / TDD / debugging | Superpowers workflows |  | Environment/plugin dependent | Internal modules |  |
| Korean-style PRD/handoff flow | Qiscus integration-skills |  | `Qiscus-Integration/integration-skills` | PLANNING_FIRST + templates |  |
| PRD/TRD | sdlc-studio |  | `DarrenBenson/sdlc-studio` | PRD/TRD templates |  |
| Wireframe | wireframe-skill |  | `yhassy/wireframe-skill` or `Magdoub/claude-wireframe-skill` | SCREEN_SPEC/simple sketch |  |
| Frontend craft / audit | `impeccable` |  | `pbakaus/impeccable` | Native visual/a11y/responsive checks |  |
| Design/wireframe audit Korean support | claude-design-auditor-skill |  | `Ashutos1997/claude-design-auditor-skill` | Impeccable/manual audit |  |
| Figma/design system | figma-suite or Figma plugin |  | `robukh/figma-suite` / environment plugin | DESIGN.md handoff |  |
| QA / release | gstack / QA / ship workflows |  | Environment/plugin dependent | Project-native tests/build/smoke |  |

## Preflight Report

For substantial work, include a short preflight note when relevant:

```text
Skill preflight:
- Required: Qiscus prd-plan, wireframe-skill, sdlc-studio trd
- Available: Qiscus prd-plan
- Missing: wireframe-skill, sdlc-studio
- Decision: asked for approval to install missing project-local skills; used templates as fallback if not approved
```


