# Impeccable Integration

Impeccable is the frontend design craft layer for UI work. Use it when the `impeccable` skill or project-local `.agents/skills/impeccable` bundle is available.

If Impeccable is unavailable, keep the same quality intent with project-native checks and state that Impeccable was not installed.

## When To Use

- New frontend surfaces.
- UX/UI redesigns.
- Landing pages, dashboards, mobile flows, onboarding, forms, empty states, settings, or product UI.
- Visual polish, typography, spacing, color, motion, copy, responsive behavior, accessibility, or performance.
- Final UI quality checks before shipping.
- Planning-first work where screen definitions need visual, accessibility, responsive, or text-overflow quality review.

## Command Mapping

| Pipeline Need | Impeccable Command |
|---|---|
| Establish product/design context | `teach` or `document` |
| Plan UX/UI before code | `shape` |
| Shape and build end to end | `craft` |
| UX review | `critique` |
| Accessibility, performance, responsive checks | `audit` |
| Final shipping polish | `polish` |
| Error states, i18n, overflow, edge cases | `harden` |
| Device-specific refinement | `adapt` |
| UI performance | `optimize` |
| Typography | `typeset` |
| Layout and spacing | `layout` |
| Color strategy | `colorize` |
| Motion | `animate` |
| UX copy | `clarify` |

## Harness Rules

- Impeccable supports Open Design and gstack. It does not replace Harness.
- Impeccable does not own PRD, policy, screen-definition logic, QA scenarios, or TRD.
- Use Impeccable references as quality guidance, not as a source for copying proprietary layouts or assets.
- Before substantial frontend implementation, prefer Open Design plus Impeccable `shape` when visual or UX decisions are not clear.
- After implementation, use `critique`, `audit`, or `polish` when the UI quality bar matters.
- Use `harden` before shipping flows with forms, errors, empty states, i18n, text overflow, or edge cases.
- If Impeccable finds a requirements, policy, state, or screen-definition issue, raise a Gap Review instead of silently changing the baseline.
