# Design Research Handoff Gate

Use this gate before any substantial Open Design work.

This is a blocking gate. Open Design must not start high-fidelity design, prototypes, component specs, visual systems, or UI polish until Harness provides a Design Research Handoff Packet or records an approved skip.

## Core Rule

For design-heavy work, full-product work, user-visible UI work, marketing surfaces, dashboards, mobile screens, landing pages, onboarding, or visual redesigns:

1. Research must search and collect relevant references.
2. Research must analyze the collected material.
3. Harness must create a Design Research Handoff Packet.
4. Open Design must receive that packet with the approved baseline.
5. Open Design must design from the packet and baseline, not from unsupported guesses.

If any step is missing, mark the Design Gate `Blocked`.

## Required Handoff Packet

Use either an inline packet or `DESIGN_RESEARCH_BRIEF.md`.

```text
Design Research Handoff Packet
- Project root:
- User goal:
- Approved baseline documents:
- Open Design route:
- Research sources:
- Comparable products / references:
- Patterns observed:
- Strengths to learn from:
- Weaknesses / risks to avoid:
- Visual language notes:
- UX flow notes:
- Accessibility / responsive notes:
- Inspiration allowed:
- Do not copy:
- Open Design instructions:
- Unknowns / assumptions:
- Harness decision: Green / Yellow / Red / Blocked / Skipped
```

## Minimum Source Standard

For substantial UI work, Research should collect at least three relevant references when web access or user-provided references are available.

Acceptable sources include:

- competitor or comparable product pages
- product screenshots or user-provided references
- design system docs
- app store screenshots
- official product documentation
- credible UI pattern references
- current local product screens

If fewer than three sources are available, record why.

## Analysis Requirement

Do not pass raw links directly to Open Design.

Research must synthesize:

- common UX patterns
- layout and information hierarchy patterns
- visual language, typography, density, color, and motion cues
- interaction strengths
- usability weaknesses
- accessibility or responsive concerns
- risks of copying proprietary layouts or assets
- what Open Design should use as inspiration
- what Open Design must avoid

## Open Design Start Condition

Open Design may start only when one of these is true:

- `Green`: Design Research Handoff Packet exists and is sufficient.
- `Yellow`: packet exists with explicit assumptions and follow-up checks.
- `Skipped`: Harness records an approved skip reason.

Open Design must not start when:

- Research Gate was silently skipped.
- only raw links were collected without analysis.
- no sources were checked and no skip was approved.
- the baseline and research synthesis conflict without Gap Review.
- Open Design route skill is missing without approved fallback.

## Skip Rule

Skipping this gate requires a recorded decision.

User approval is required when skipping could affect:

- product positioning
- UX quality
- visual direction
- accessibility
- responsive behavior
- marketing impact
- conversion quality
- implementation handoff quality
- delivery risk

Valid skip examples:

```text
Skipped: This is a backend-only task with no user-visible design surface.
Skipped: User provided an approved design system and explicitly asked not to research external references.
```

Invalid skip examples:

```text
Skipped: The design seems obvious.
Skipped: No time.
Skipped: Open Design can figure it out.
```

## Delegated Agent Rule

If Research and Open Design are delegated to separate agents:

- Research agent owns the Design Research Handoff Packet.
- Open Design agent must verify the packet exists before starting.
- If the packet is missing or insufficient, Open Design agent must stop and return a Clarification Request or Gap Review to Harness.
- Harness decides whether to ask the user, patch the baseline, approve a skip, or rerun Research.

## Final Reporting

For design-heavy work, Harness final reporting must include:

```text
Design research handoff:
- Sources checked:
- Handoff packet: inline / DESIGN_RESEARCH_BRIEF.md / skipped
- Open Design route:
- Assumptions:
- Decision:
```
