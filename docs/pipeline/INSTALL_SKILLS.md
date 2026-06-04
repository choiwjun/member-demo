# Install Skills

Use this when a needed workflow skill is missing on another PC or fresh clone.

Never install silently. Ask the user first.
Never silently continue with fallback. Fallback requires user approval unless the task is L0 Direct and the missing skill is irrelevant.
The -Yes switch may be used only after explicit user approval in the current conversation.

## Install Decision Flow

1. Identify the current task.
2. Identify the needed skill from `SKILL_AVAILABILITY.md`.
3. Check active session skills and project-local folders.
4. If missing, state why the skill is useful.
5. Ask the user for approval before installing or downloading.
6. Prefer project-local installation under `.agents/skills/`.
7. Preserve license and notices.
8. Verify the installed route or `SKILL.md`.
9. Record the install or fallback in `ORIENTATION_CHECKLIST.md` when useful.

## Preferred Location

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

## Approval Prompt Shape

```text
This task needs [skill] because [reason].
It is not available in this project/session.
Checked locations: [locations].
Do you want me to install it project-locally under .agents/skills/?
```

If fallback is viable, ask explicitly:

```text
Alternative: proceed with [fallback] instead of installing [skill].
This may reduce [coverage/quality/speed/reproducibility].
Do you want to approve this fallback?
```

## Verification

After install, verify:

- folder exists
- expected `SKILL.md` or command route exists
- license/notice files are preserved
- README or usage docs are present
- `ORIENTATION_CHECKLIST.md` records the result when useful
- if `scripts/install-skills.ps1 -Yes` was used, the current conversation contains explicit user approval

## Fallback

If installation is declined or blocked:

- use `PLANNING_FIRST.md`
- use `TEMPLATES.md`
- state which skill was missing
- state what fallback was used
