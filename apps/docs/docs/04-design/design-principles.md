# Design Principles and Direction

> **Purpose:** The rules that settle design arguments, and the recommended visual direction — without finalising brand identity, which needs owner input.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. **Brand name, logo, colours and typefaces are TBD (Q-001).**
> **Related:** [Design system](design-system.md) · [UI/UX guidelines](ui-ux-guidelines.md) · [Product vision](../01-product/product-vision.md)

## 1. Recommended direction

**Public site — "editorial boutique":** photography-led, confident typography, generous whitespace, calm interaction. It should feel like an independent beauty brand, not a salon template. **Admin — "operational clarity":** neutral, dense where useful, high contrast, large touch targets, phone-first.

| Ingredient | Public site | Admin |
|---|---|---|
| Imagery | Real portfolio photography is the hero; no stock photos of hair work | Thumbnails only |
| Type | One display face with character + one workhorse sans (families TBD; licensing and load cost checked) | One sans, tabular numerals for times and money |
| Colour | A restrained neutral base + one brand accent (TBD with owner) | Neutral base; semantic colours only for status |
| Layout | Generous space, asymmetry used deliberately, grid broken on purpose | Lists and cards on mobile; tables only on wide screens |
| Motion | Short, purposeful: reveal, hover feedback, sheet transitions | Minimal feedback only |

**Avoid the "AI-made" look** ([S40](../01-product/research/bibliography.md), pattern on generic landing heroes): default gradient hero, glass cards everywhere, stock imagery, identical card grids, vague headlines. Replace with real photography, specific copy and one clear action.

## 2. Principles

1. **Task first.** Each screen is specified by user, goal, primary action, states and failure recovery before any styling ([playbook §1.2](ui-ux-guidelines.md)).
2. **One primary action per view.** Primary, secondary, tertiary and destructive actions look different and sit apart.
3. **Honest interface.** No false urgency, scarcity claims, pre-ticked extras, confirm-shaming, trick wording or hidden costs. These are specified dark patterns in India ([S22](../01-product/research/bibliography.md)). A design-review checklist enforces this ([guidelines §10](ui-ux-guidelines.md)).
4. **Mobile first, then enhance.** Design the phone layout deliberately; do not shrink the desktop.
5. **Every state is designed.** Initial, loading, empty, partial, success, error, disabled, offline (where relevant).
6. **Accessible by construction.** WCAG 2.2 AA, semantic HTML, visible focus, reduced motion respected ([accessibility](accessibility-guidelines.md)).
7. **Hierarchy by proximity and scale before borders and shadows.** Fewer lines, more space.
8. **Motion explains.** Feedback, continuity and orientation only; coordinated timings; never blocks interaction.
9. **Tokens, not one-offs.** Every colour, space, radius, shadow and duration comes from the [design system](design-system.md).
10. **Human voice.** Plain words, specific labels, kind errors, calm confirmations.

## 3. Brand direction options to present to the owner

| Option | Feel | Risk |
|---|---|---|
| **A. Quiet editorial** | Lots of white space, serif display, black/neutral with a single accent | Can feel cold without warm photography |
| **B. Warm artisanal** | Earthy neutrals, softer shapes, handwritten touches used sparingly | Can drift to "craft-fair" clichés |
| **C. Modern monochrome** | High contrast, bold type, restrained colour | Can feel generic if photography is weak |

Choosing needs: brand name, existing identity, owner's taste, photography style (Q-001, Q-006). No palette is proposed here.
