# Design System

> **Purpose:** Specify the token structure, component inventory and governance so the interface stays consistent as it grows. Values depending on brand are `TBD`.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. Based on the supplied playbook sections on tokens, components and states ([S41](../01-product/research/bibliography.md)).
> **Related:** [Design principles](design-principles.md) · [UI/UX guidelines](ui-ux-guidelines.md) · [Frontend architecture](../05-architecture/frontend-architecture.md)

## 1. Token architecture

Tokens are **semantic** (purpose) and map to raw values in one place; themes change values, never components.

| Group | Tokens (names) | Values |
|---|---|---|
| Colour | `bg-canvas`, `bg-surface`, `bg-raised`, `text-primary`, `text-muted`, `border-subtle`, `action-primary`, `action-primary-contrast`, `focus-ring`, `feedback-success/warning/danger/info` | **TBD** (brand); every text/background pair must pass contrast: 4.5:1 text, 3:1 large text and UI components |
| Typography | `font-display`, `font-sans`, scale `text-xs … text-4xl`, line-heights, `tracking-tight` for headings | Families **TBD**; scale e.g. 12/14/16/18/20/24/32/48 px as a starting point, fluid via `clamp()` for headings |
| Spacing | 4-px base scale `space-1 … space-24` | Defined once; proximity rule: label–input < input–help < field–field < section–section |
| Shape | `radius-sm/md/lg/xl/pill` | One scale; cards one step larger than inputs |
| Elevation | `elev-0/1/2/3` | Used for menus, sheets, dialogs and lifted items only |
| Motion | `dur-fast 120ms`, `dur-normal 200ms`, `dur-slow 320ms`, `ease-standard`, `ease-emphasised` | Starting values from the playbook; tuned in review; all disabled/shortened under `prefers-reduced-motion` |
| Layers | `z-base 0`, `z-sticky 10`, `z-dropdown 20`, `z-overlay 30`, `z-dialog 40`, `z-toast 50` | Documented scale; no ad-hoc z-index |
| Layout | max content width, gutters, breakpoints (`sm 40rem`, `md 48rem`, `lg 64rem`, `xl 80rem`) | Mobile-first; container queries for reusable cards |

**Values adopted in Slice 1** (neutral and unbranded; the brand is undecided, Q-001 and Q-006; see [playbook A.1](ui-ux-implementation-playbook.md#a1-foundations-pages-read-for-slice-1-december-2026)). `apps/web/src/styles/globals.css` defines them; components use the role names only.

| Group | Value |
|---|---|
| Spacing | `space-N` = N × 4px: `space-1` 4, `space-2` 8, `space-3` 12 (inside a group), `space-4` 16, `space-6` 24, `space-10` 40 (between groups) |
| Shape | `radius-sm` 4px, `radius-md` 8px (inputs, buttons), `radius-lg` 12px (cards), `radius-xl` 16px; 24px held back for large surfaces; inner radius = outer radius − padding |
| Colour, light | `bg-canvas` `#ffffff`, `bg-surface` `#f4f4f5`, `text-primary` `#1b1b1d`, `text-muted` `#4a4d55`, `border-control` `#767a85`, `action-primary` `#1a4fb8`, `focus-ring` `#1a4fb8` |
| Colour, dark | `bg-canvas` `#121212`, `bg-surface` `#1e1e20`, `text-primary` `#e4e4e6`, `text-muted` `#adb0b8`, `border-control` `#8a8d96`, `action-primary` `#8ab4f8`, `focus-ring` `#8ab4f8` |
| Focus | 3px solid `focus-ring`, 3px offset, `:focus-visible` only, on links, buttons, inputs and checkbox rows |

`border-control` is new: `border-subtle` stays for decorative dividers, which need not reach 3:1; the edge of an input or button must. Every pair was measured against both `bg-canvas` and `bg-surface` in both modes (text at least 13:1, muted text at least 7.7:1, links at least 6.7:1, control borders at least 3.9:1, focus ring at least 6.7:1). Not yet defined: `bg-raised`, `border-subtle`, `action-primary-contrast`, the feedback colours, typography scale, elevation, motion and layers, none of which Slice 1 needs.

Implementation target: CSS custom properties exposed to Tailwind's theme layer; shadcn/ui components consume the same tokens ([ADR-0001](../05-architecture/adr/0001-use-nextjs.md), [technology stack](../05-architecture/technology-stack.md)).

## 2. Component inventory

| Family | Components | Required states / notes |
|---|---|---|
| Actions | Button (primary, secondary, outline, ghost, destructive, link, icon), Link | default, hover, focus-visible, pressed, disabled-with-reason, loading (also disables) |
| Forms | Text, Textarea, Select, Radio, Checkbox, Switch, Date/Time picker, File upload, OTP/code, Stepper | default, focus, filled, invalid, valid, disabled, read-only; persistent labels; error + help linked with `aria-describedby` |
| Feedback | Inline message, Banner, Toast, Skeleton, Spinner, Progress, Empty state, Error state | Toasts never the only error surface; skeleton only when layout is known |
| Overlay | Dialog, Bottom sheet / Drawer, Popover, Tooltip, Menu | Focus trap and return; Escape; sheet on mobile, dialog on desktop |
| Navigation | Header, Mobile menu, Bottom tabs (admin), Sidebar (admin), Breadcrumbs, Tabs, Pagination | Active state, `aria-current`, keyboard operable |
| Content | Card (service, portfolio, product), Gallery, Badge/Status, Accordion (FAQ), Rich text | Status = icon + text + colour; card hover only as enhancement |
| Data (admin) | List-card (mobile), Table (wide), Filter chips, Search, Calendar day/week | Empty/loading/error; row actions; responsive strategy |

## 3. Page templates

Marketing/editorial · Service detail · Gallery · Form flow (stepper) · Status page (manage) · Admin list-detail · Admin settings. Each template defines hierarchy, spacing rhythm and its state set ([page specifications](page-specifications.md)).

## 4. Governance

- A new value is an intentional system decision recorded in this document (or an ADR if it changes architecture).
- Component additions need: purpose, variants, states, a11y notes, responsive behaviour.
- Documentation of tokens and components will live with the code once it exists (Storybook-type catalogue is optional, decide at R1 start).
- Visual regression tests are limited to the few components that carry brand risk (hero, card, button) to avoid noise.

## 5. Not decided here (needs owner input)

Brand colours, typefaces, logo usage, photography style, iconography set (one consistent set; stroke weight and size rules from the playbook apply), illustration use.
