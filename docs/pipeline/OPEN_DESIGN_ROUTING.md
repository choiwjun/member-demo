# Open Design Routing

Use this reference only after Harness classifies the work as design-heavy or full-product work and the planning/design research gate has enough context.

For Korean-style planning-first work, Open Design starts after Product Planner has produced or patched the relevant screen list, screen specification, storyboard, and policy/PRD baseline. Open Design should not rewrite planning logic; it should design from the baseline and raise gap reviews when the baseline is missing, conflicting, ambiguous, infeasible, or unverifiable.

## Design Research Gate

Before substantial Open Design work, Harness must run the Research Gate in `STAGE_GATES.md` unless Harness records an approved skip decision.

Research Gate must:

- search and collect relevant web references, comparable products, competitor flows, and design patterns when external examples can improve the design
- summarize common UX patterns, visual language, strengths, weaknesses, risks, and opportunities
- identify what may be used as inspiration and what must not be copied
- pass the synthesis to Open Design with the approved PRD, screen spec, storyboard, or baseline documents

Open Design must not start high-fidelity design until it has either a Research Gate synthesis or an approved Research Gate skip.

## Required Handoff To Open Design

Before Open Design starts substantial design work, Harness must provide the Design Research Handoff Packet defined in `DESIGN_RESEARCH_HANDOFF.md`.

The packet must include collected sources, analysis, observed patterns, strengths, weaknesses, visual language notes, UX flow notes, inspiration boundaries, and Open Design instructions.

Open Design must stop and return a clarification request or Gap Review when:

- the packet is missing
- only raw links were provided without analysis
- no sources were checked and no skip was approved
- the packet conflicts with the approved baseline
- the selected Open Design route is unclear

Choose the route that matches the user-visible surface. Do not apply every route.

## Core Web And Product UI

- `web-prototype`: desktop single-page HTML prototype, landing page, marketing page, hero page, or general web surface.
- `saas-landing`: SaaS marketing hero, features, integrations, pricing preview, social proof, and CTA.
- `dashboard`: admin, analytics, dense operational UI, internal tools, monitoring, metrics, and data workflows.
- `pricing-page`: pricing tiers, comparison tables, plan selection, billing CTAs, and upgrade flows.
- `docs-page`: documentation layout, developer docs, help center, API docs, changelog, and knowledge base.
- `blog-post`: editorial long-form, article layout, newsletter-style article, and content-heavy reading surface.

## Mobile And App Experiences

- `mobile-app`: framed mobile app screens, native-style app flows, product screens, and mobile UI handoff.
- `mobile-onboarding`: splash, value proposition, sign-in, setup, onboarding, and activation flows.
- `gamified-app`: gamified mobile prototype, rewards, progress loops, achievements, and playful app UX.
- `dating-web`: consumer dating dashboard or dating-product web surface.

## Marketing And Content Surfaces

- `email-marketing`: product launch email, lifecycle email, promotional email, and announcement email.
- `social-carousel`: 1080x1080 social carousel, campaign slides, feature carousel, or educational social sequence.
- `magazine-poster`: magazine-style poster, editorial poster, campaign visual, premium promotional layout.
- `digital-eguide`: two-spread guide, downloadable guide, lead magnet, or educational PDF-style layout.

## Motion And Experimental Visuals

- `motion-frames`: animated motion hero, frame-by-frame motion concept, interaction storytelling, and motion direction.
- `sprite-animation`: pixel/8-bit explainer, retro animation, sprite-based concept, or playful educational sequence.

## Early Ideation And Design Review

- `wireframe-sketch`: early visible ideation sketch, low-fidelity layout exploration, and rough UX direction.
- `critique`: design self-critique covering hierarchy, interaction, accessibility, consistency, and quality.
- `tweaks`: adjustable parameter panel for refining visual style, density, tone, or layout parameters.

For planning-first work, prefer screen-definition-driven wireframes from `PLANNING_FIRST.md` before high-fidelity Open Design work. Use `wireframe-sketch` only when the screen definition is sufficient or when the user explicitly wants rough ideation.

## Deck Mode

- `magazine-web-ppt`: polished presentation deck with stronger visual direction.
- `simple-deck`: simple, clear, lightweight presentation deck.
- `weekly-update`: weekly update deck, status report, progress recap, or stakeholder update.

External or unavailable route:

- `replit-deck`: optional external route only. Do not select unless the project explicitly provides that skill or template.

## Document-Flavored Surfaces

- `pm-spec`: product manager spec surface, product planning document as a designed artifact.
- `team-okrs`: OKR document, team goals, operating plan, and quarterly planning surface.
- `meeting-notes`: meeting notes, decision log, workshop recap, and collaboration summary.
- `kanban-board`: kanban-style board, workflow visualization, task board, and planning board.
- `eng-runbook`: engineering runbook, operational guide, incident guide, and technical procedure surface.
- `finance-report`: finance report, business metrics, investor-style summary, and financial analysis surface.
- `invoice`: invoice, billing document, receipt-style document, and commercial document layout.
- `hr-onboarding`: HR onboarding guide, employee guide, policy walkthrough, and internal enablement surface.

## Routing Rules

1. Prefer the route that matches the user-visible surface, not the internal implementation layer.
2. Choose the narrowest route that produces the needed handoff.
3. Use `wireframe-sketch` before high-fidelity work when requirements or information architecture are unclear.
4. Use `critique` or Impeccable `critique` after design output when quality, accessibility, or polish matters.
5. Use `tweaks` when the user wants iteration on style, density, mood, or layout rather than a new design.
6. For full product features, pair the route with `COMPONENT_SPEC.md` or `DESIGN.md` so gstack can implement without guessing.
7. For planning-first work, design may refine layout and interaction details, but policy, requirements, permissions, and state logic must be changed through a Harness-approved Gap Review.
8. If a route-specific skill is missing, use `SKILL_AVAILABILITY.md` and `INSTALL_SKILLS.md` before installing anything.
9. If Research Gate or Design Gate is skipped for UI-heavy work, record the reason and approval in the gate ledger.
10. For substantial Open Design work, require `DESIGN_RESEARCH_HANDOFF.md` before route execution.
