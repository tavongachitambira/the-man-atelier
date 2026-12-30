# UI/UX Implementation Playbook

> **Purpose:** A developer-oriented reference for translating UI/UX principles and interaction patterns into working interfaces. It is the client-side playbook supplied by the developer (S41), kept in the repository so every session can follow it.
> **Status:** Draft v0.1 · 2026-12-09 · Proposed. Reproduced as supplied, apart from this header, one level of heading demotion and Appendix A. Where it conflicts with the product's own [design system](design-system.md), [UI/UX guidelines](ui-ux-guidelines.md) (including the honesty checklist) or [accessibility guidelines](accessibility-guidelines.md), those win.
> **Related:** [UI/UX guidelines](ui-ux-guidelines.md) · [Design system](design-system.md) · [Frontend architecture](../05-architecture/frontend-architecture.md) · [Bibliography (S40, S41)](../01-product/research/bibliography.md)

*A practical reference for designing and building polished web interfaces.*

**Primary reference:** [DesignMotionHQ UX Pattern Library](https://designmotionhq.com/patterns)  
**Related resource:** [DesignMotionHQ](https://designmotionhq.com/)

> This playbook is an independently written synthesis and implementation guide. It is not an official DesignMotionHQ document, nor a transcript of its Instagram videos. The public pattern library is used as a reference for the topics and pattern taxonomy. Always consult the linked original pattern pages for their full examples and demonstrations.

---

## Contents

1. How to use this playbook
2. UX foundations: think before implementation
3. Visual design foundations
4. Design systems and design tokens
5. Layout systems and responsive design
6. Typography
7. Colour systems and accessibility
8. Surfaces, borders, shadows and depth
9. Component implementation patterns
10. Forms and input patterns
11. Navigation patterns
12. Overlays and layered interfaces
13. Feedback, loading and system states
14. Interaction patterns
15. Motion and animation
16. Content design and microcopy
17. Common product flows
18. Data-heavy interfaces
19. Accessibility implementation
20. React implementation architecture
21. CSS implementation techniques
22. UX audit and quality assurance
23. Practical implementation checklist
24. Reference pattern index
25. Further learning and source links

---

## 1. How to use this playbook

UI/UX is not simply the process of making a page attractive. It is the process of making an interface understandable, usable, predictable, accessible and visually coherent.

Use the sections in this order when building a new feature:

1. Understand the user, task and context.
2. Define the information hierarchy and primary action.
3. Choose the interaction pattern that fits the task.
4. Define the visual system and design tokens.
5. Design the layout for small and large screens.
6. Specify all relevant component and page states.
7. Implement semantic, accessible components.
8. Add motion and visual polish.
9. Test realistic workflows, edge cases and responsive behaviour.

### 1.1 The four layers of interface quality

| Layer | Main question | Examples |
|---|---|---|
| Usability | Can the user complete the task? | Clear flows, sensible defaults, discoverability |
| Information design | Can the user understand what matters? | Hierarchy, grouping, labels, content density |
| Visual design | Does the interface communicate a coherent visual language? | Typography, colour, spacing, surfaces |
| Interaction design | Does the interface respond in a predictable way? | Hover, focus, loading, transitions, feedback |

A visually polished interface can still have poor UX if the task flow is confusing or the system gives no feedback.

### 1.2 A useful screen specification

Before coding a screen, write down:

- **User:** Who is using this screen?
- **Goal:** What are they trying to accomplish?
- **Primary action:** What is the most important action?
- **Secondary actions:** What else can they do?
- **Information:** What must be visible immediately?
- **States:** What happens when data is loading, missing, invalid, saved or unavailable?
- **Constraints:** Is the screen used on mobile, desktop, keyboard, touch or assistive technology?
- **Failure recovery:** If something goes wrong, how does the user continue?

Do not start by choosing a gradient, a card style or an animation. Start with the task.

---

## 2. UX foundations: think before implementation

### 2.1 Information hierarchy

Information hierarchy determines the order in which users notice and understand content.

A practical hierarchy:

1. Page purpose or title.
2. Primary action.
3. Critical information.
4. Supporting information.
5. Secondary actions.
6. Low-priority metadata.

#### Implementation techniques

- Use size, weight, contrast and spacing to communicate priority.
- Give the primary action a visually distinct treatment.
- Avoid giving every button the same visual weight.
- Group related information spatially.
- Use headings that describe the content, not vague labels.
- Keep destructive actions visually and spatially separate from routine actions.

#### Action hierarchy

| Priority | Typical treatment | Example |
|---|---|---|
| Primary | Filled, high contrast | Save, Create project, Continue |
| Secondary | Outline or lower emphasis | Preview, Cancel |
| Tertiary | Text or icon button | More details |
| Destructive | Explicit danger treatment | Delete workspace |

A destructive action should not look like an ordinary primary action simply because both are buttons.

### 2.2 Affordances and signifiers

An affordance is an action an object makes possible. A signifier communicates where and how that action can be performed.

Examples:

- A button looks pressable.
- An underlined link looks navigable.
- A drag handle communicates draggable behaviour.
- A chevron communicates disclosure or navigation.
- A focus ring communicates keyboard position.

**Implementation rule:** Do not make a static element look interactive unless it actually responds to interaction.

Use native elements where possible:

- `<button>` for actions.
- `<a>` for navigation.
- `<input>` for data entry.
- `<label>` for field labels.
- `<details>` and `<summary>` for simple disclosure where appropriate.

### 2.3 Recognition over recall

Users should not have to remember information from one part of the interface to use another.

Prefer:

- Visible labels over icon-only controls.
- Selected filters displayed as removable chips.
- Inline summaries of chosen options.
- Recently used items.
- Clear current navigation state.
- Helpful defaults and examples.

### 2.4 Progressive disclosure

Show the information needed for the current task first. Reveal advanced or optional controls when needed.

Useful for:

- Advanced search filters.
- Settings pages.
- Multi-step forms.
- Complex configuration panels.
- Technical dashboards.

Do not hide essential information behind multiple layers of navigation.

### 2.5 Consistency and predictability

Consistency means the same interaction should behave similarly throughout a product.

Examples:

- Escape closes dismissible dialogs.
- Enter submits a form when appropriate.
- A destructive action uses a consistent confirmation pattern.
- The same button variant has the same visual meaning.
- Loading and success feedback use consistent language.

Consistency reduces the amount users must learn.

---

## 3. Visual design foundations

### 3.1 Visual hierarchy

Five useful tools for establishing hierarchy:

1. **Scale:** Important elements are often larger.
2. **Weight:** Stronger typographic weight can indicate importance.
3. **Contrast:** High contrast attracts attention.
4. **Position:** Earlier or more prominent placement affects scanning.
5. **Whitespace:** Space separates groups and creates emphasis.

Do not use all five at maximum intensity on every element. If everything is prominent, nothing is prominent.

### 3.2 Gestalt principles

Gestalt principles explain how people perceive relationships between visual elements.

#### Proximity
Elements close together are perceived as related.

**Use:** Put a field label near its input; group related settings together.

#### Similarity
Elements that look alike are perceived as belonging to the same category.

**Use:** Keep related buttons, status indicators and navigation items visually consistent.

#### Common region
Elements inside the same bounded area are perceived as a group.

**Use:** Cards, panels and grouped form sections.

#### Continuity
The eye tends to follow aligned paths.

**Use:** Align form fields, table columns, navigation and content edges.

#### Figure-ground
Users distinguish foreground content from its background.

**Use:** Dialog backdrops, surface contrast and clear content boundaries.

#### Common fate
Elements moving together are perceived as related.

**Use:** Animate a panel and its disclosure icon as one coordinated interaction.

### 3.3 Proximity rule

Use spacing to communicate grouping before adding borders everywhere.

Example:

- Label and input: close.
- Input and helper text: close.
- Separate form sections: larger gap.
- Separate page regions: larger gap still.

A border is not required around every group. Excessive borders create visual noise.

### 3.4 Visual density

Density is the amount of useful information visible in a given area.

High-density interfaces are appropriate for:

- Issue trackers.
- Admin panels.
- Analytics tools.
- Data tables.
- Developer tools.

Low-density interfaces are appropriate for:

- Marketing pages.
- Editorial experiences.
- Onboarding.
- Focused tasks.

Density is not the same as cramming. Keep labels readable, actions discoverable and related content grouped.

### 3.5 Grid systems

A grid creates consistent alignment across a page.

Common desktop approach:

- 12-column grid.
- Consistent page gutters.
- Defined maximum content width.
- Reusable column gaps.
- Breakpoints that change the number of columns.

Example CSS:

```css
.page-container {
  width: min(100% - 2rem, 80rem);
  margin-inline: auto;
}

.grid-layout {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 1.5rem;
}

.main-content {
  grid-column: span 8;
}

.sidebar {
  grid-column: span 4;
}

@media (max-width: 48rem) {
  .main-content,
  .sidebar {
    grid-column: 1 / -1;
  }
}
```

Do not force every page into twelve columns. The grid is a tool, not a design requirement.

### 3.6 Golden ratio

The golden ratio is approximately 1.618. It can be used as an exploratory proportion for layouts, typography or image composition.

It is not a universal law of good design. Use it only when it improves the composition and remains usable across screen sizes.

---

## 4. Design systems and design tokens

A design system is a shared set of decisions, rules, components and patterns that keeps an interface consistent as it grows.

A design system is more than a colour palette.

It can contain:

- Design principles.
- Colour tokens.
- Typography tokens.
- Spacing tokens.
- Radius and border tokens.
- Elevation tokens.
- Motion tokens.
- Component variants.
- Interaction states.
- Accessibility rules.
- Content and voice guidelines.

### 4.1 Design tokens

Tokens are named values representing design decisions.

Instead of scattering arbitrary values throughout stylesheets, define reusable tokens.

```css
:root {
  /* Colour */
  --color-bg: #0b0d12;
  --color-surface: #131722;
  --color-surface-raised: #1b2230;
  --color-text: #f4f6fb;
  --color-text-muted: #a4adbd;
  --color-border: #30394a;
  --color-primary: #8b9cff;
  --color-danger: #f06b75;
  --color-success: #4fc69a;

  /* Typography */
  --font-sans: Inter, system-ui, sans-serif;
  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.125rem;
  --text-xl: 1.25rem;
  --text-2xl: 1.5rem;
  --text-3xl: 2rem;

  /* Spacing */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;
  --space-16: 4rem;

  /* Shape */
  --radius-sm: 0.375rem;
  --radius-md: 0.625rem;
  --radius-lg: 0.875rem;
  --radius-xl: 1.25rem;
  --radius-pill: 999px;

  /* Motion */
  --duration-fast: 120ms;
  --duration-normal: 200ms;
  --duration-slow: 320ms;
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-emphasized: cubic-bezier(0.2, 0.8, 0.2, 1);
}
```

These values are examples, not mandatory defaults. Choose values appropriate to the product and document the decisions.

### 4.2 Semantic tokens

Prefer tokens that describe purpose rather than raw colour.

For example:

- `--color-text-primary`
- `--color-text-muted`
- `--color-bg-canvas`
- `--color-bg-surface`
- `--color-border-subtle`
- `--color-action-primary`
- `--color-feedback-danger`

This makes themes easier to maintain.

### 4.3 Component tokens

Component-specific tokens can be added when a component needs a controlled visual rule.

```css
:root {
  --button-height-md: 2.5rem;
  --button-padding-x-md: 1rem;
  --input-height: 2.75rem;
  --card-padding: 1.25rem;
}
```

Avoid creating a token for every one-off pixel value. Tokens should represent reusable decisions.

### 4.4 Theme architecture

A theme should change semantic token values rather than require every component to be rewritten.

```css
[data-theme="light"] {
  --color-bg: #ffffff;
  --color-surface: #f6f7f9;
  --color-text: #151922;
  --color-text-muted: #596273;
  --color-border: #dce1e8;
}

[data-theme="dark"] {
  --color-bg: #0b0d12;
  --color-surface: #131722;
  --color-text: #f4f6fb;
  --color-text-muted: #a4adbd;
  --color-border: #30394a;
}
```

### 4.5 Design system documentation

Document:

- Token names and values.
- Why each token exists.
- Component variants.
- Component states.
- Responsive behaviour.
- Motion behaviour.
- Accessibility requirements.
- Rules for adding new variants.

A useful rule: a new value should be an intentional system decision, not an accidental one-off.

---

## 5. Layout systems and responsive design

### 5.1 Mobile-first implementation

Start with the narrow layout and progressively add space and complexity for larger screens.

```css
.dashboard {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

@media (min-width: 48rem) {
  .dashboard {
    grid-template-columns: 16rem minmax(0, 1fr);
    gap: 1.5rem;
  }
}

@media (min-width: 80rem) {
  .dashboard {
    grid-template-columns: 18rem minmax(0, 1fr) 20rem;
  }
}
```

Do not simply shrink the desktop layout. Reconsider what is important on mobile.

### 5.2 Responsive behaviour by component

| Component | Desktop | Mobile |
|---|---|---|
| Sidebar | Persistent side navigation | Drawer or bottom navigation |
| Data table | Multiple columns | Prioritised columns or stacked rows |
| Modal | Centred dialog | Full-screen dialog or bottom sheet |
| Toolbar | Inline actions | Overflow menu or wrapped actions |
| Filters | Sidebar or toolbar | Filter sheet |
| Cards | Multi-column grid | Single column or horizontal scroll |
| Navigation | Full navigation | Compact menu or tabs |

### 5.3 Fluid sizing

Use fluid values when gradual scaling is appropriate.

```css
.page-title {
  font-size: clamp(2rem, 4vw, 3.5rem);
}

.page-container {
  padding-inline: clamp(1rem, 4vw, 3rem);
}
```

### 5.4 Container queries

Container queries let a component respond to its available space instead of the viewport.

```css
.card-region {
  container-type: inline-size;
}

.product-card {
  display: grid;
  gap: 1rem;
}

@container (min-width: 34rem) {
  .product-card {
    grid-template-columns: 9rem 1fr;
  }
}
```

Use them for reusable components that can appear in different layout contexts.

### 5.5 Touch targets

Interactive controls need enough space to be used accurately by touch.

- Aim for at least 44 × 44 CSS pixels for common touch controls.
- Keep sufficient space between adjacent controls.
- Do not rely on hover for essential actions.
- Provide visible pressed and focus states.

---

## 6. Typography

Typography affects readability, hierarchy, personality and perceived quality.

### 6.1 Type scale

Use a consistent scale rather than choosing every font size independently.

Example:

| Role | Example size |
|---|---:|
| Caption | 12px |
| Small | 14px |
| Body | 16px |
| Large body | 18px |
| Heading 3 | 20px |
| Heading 2 | 24px |
| Heading 1 | 32px |
| Display | 48px |

Adjust the scale for the product, typeface and viewing distance.

### 6.2 Typography rules

- Use a limited number of font families.
- Establish clear heading levels.
- Keep body text comfortable to read.
- Use line height appropriate to font size.
- Avoid long lines of text.
- Use font weight to establish hierarchy, not decoration.
- Check that the chosen font actually loads.
- Use tabular numerals for aligned numeric data when appropriate.
- Avoid overly tight tracking on small text.

Example:

```css
body {
  font-family: var(--font-sans);
  font-size: var(--text-base);
  line-height: 1.5;
  color: var(--color-text);
}

h1,
h2,
h3 {
  line-height: 1.15;
  letter-spacing: -0.025em;
}

.metadata {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}
```

### 6.3 Text measure

Long lines reduce reading comfort. Limit the width of paragraphs.

```css
.prose {
  max-width: 68ch;
}
```

### 6.4 Text truncation

Use truncation only when the full content remains accessible.

```css
.truncate {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
```

Provide a way to inspect the complete value where it matters, such as a detail view or accessible label.

---

## 7. Colour systems and accessibility

### 7.1 Colour roles

A practical colour system includes:

- Background.
- Surface.
- Raised surface.
- Primary text.
- Secondary text.
- Border.
- Primary action.
- Secondary action.
- Success.
- Warning.
- Danger.
- Informational feedback.

Do not use colour as the only way to communicate meaning.

For example, a status should combine colour with a label or icon.

### 7.2 Contrast

Check text and interactive component contrast against their actual backgrounds.

WCAG contrast guidance commonly requires:

- 4.5:1 for normal text at AA.
- 3:1 for large text at AA.
- 3:1 for meaningful non-text UI components and graphical objects in applicable cases.

Use a contrast checker rather than judging by eye.

### 7.3 Colour palette construction

A useful palette contains:

- A neutral scale.
- One or more brand/action colours.
- Semantic feedback colours.
- Light and dark theme mappings.

Avoid using many unrelated accent colours. Accent colour should communicate a purpose.

### 7.4 Gradients

Gradients can create depth, atmosphere and visual emphasis.

Good practices:

- Use a limited number of colour stops.
- Keep text contrast strong.
- Avoid gradients behind every card and button.
- Use subtle gradients for ambient backgrounds or focal areas.
- Check the gradient at different screen sizes.
- Avoid using a gradient to disguise weak hierarchy.

```css
.hero {
  background:
    radial-gradient(circle at 80% 10%, rgb(120 110 255 / 18%), transparent 35%),
    linear-gradient(145deg, #101522, #0b0d12);
}
```

### 7.5 Dark mode

Dark mode is not simply white backgrounds turned black.

Use multiple surface levels:

- Canvas.
- Standard surface.
- Raised surface.
- Overlay surface.

Keep text contrast high enough and avoid pure white on pure black for every situation. Check borders, focus rings, disabled states, charts and shadows in both themes.

---

## 8. Surfaces, borders, shadows and depth

### 8.1 Surface hierarchy

Use surface values to communicate layers.

Example:

1. Canvas: page background.
2. Surface: cards and panels.
3. Raised surface: menus, popovers and floating controls.
4. Overlay: dialogs and temporary layers.

A subtle border can distinguish adjacent surfaces without requiring a heavy shadow.

### 8.2 Border radius

Use a controlled radius scale.

- Small radius: compact controls.
- Medium radius: inputs and buttons.
- Large radius: cards and panels.
- Extra-large radius: large promotional surfaces.
- Pill radius: badges and pill controls.

Avoid mixing unrelated radii without a clear reason.

### 8.3 Shadow and elevation

Shadows should communicate elevation, not decorate every element.

Use elevation for:

- Menus.
- Popovers.
- Dialogs.
- Floating action controls.
- Draggable items while lifted.

For flat product interfaces, layered surface colours and subtle borders may communicate depth more cleanly than large shadows.

### 8.4 Z-index management

A larger `z-index` does not always mean an element appears above everything else. Stacking contexts can isolate descendants.

Create a documented layer scale:

```css
:root {
  --z-base: 0;
  --z-sticky: 10;
  --z-dropdown: 20;
  --z-overlay: 30;
  --z-dialog: 40;
  --z-toast: 50;
}
```

Use `z-index` intentionally. Be aware that properties such as `transform`, `opacity`, `filter` and positioned elements can create stacking contexts.

---

## 9. Component implementation patterns

Components should have consistent variants, states, semantics and responsive behaviour.

### 9.1 Buttons

Common variants:

- Primary.
- Secondary.
- Outline.
- Ghost.
- Destructive.
- Link.
- Icon-only.

Common sizes:

- Small.
- Medium.
- Large.

Important states:

- Default.
- Hover.
- Focus-visible.
- Active/pressed.
- Disabled.
- Loading.

Example:

```css
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding: 0.625rem 1rem;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color var(--duration-fast) var(--ease-standard),
    border-color var(--duration-fast) var(--ease-standard),
    transform var(--duration-fast) var(--ease-standard);
}

.button:active {
  transform: scale(0.98);
}

.button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 3px;
}

.button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}
```

Use a real `<button>`. Do not use a clickable `<div>` as a button.

### 9.2 Cards

Cards group related content. They should not become a default wrapper for every piece of information.

A card can contain:

- Title.
- Description.
- Metadata.
- Image or icon.
- Status.
- Primary action.
- Secondary action.

Card interaction rules:

- If the whole card navigates, make the navigation target clear.
- Avoid nesting buttons or links inside a single clickable link.
- Keep action placement consistent.
- Use hover only as an enhancement.
- Make mobile behaviour work without hover.

### 9.3 Badges and status indicators

Use badges for compact metadata or state.

Good status pattern:

- Icon or visual marker.
- Text label.
- Optional supporting explanation.

Do not communicate status through colour alone.

### 9.4 Tooltips

Use tooltips for brief supplementary information, not essential instructions.

Rules:

- Open on hover and keyboard focus.
- Provide a small delay to avoid accidental activation.
- Keep the text concise.
- Position within the viewport.
- Support touch through an alternative interaction.
- Do not put interactive controls inside a tooltip.

### 9.5 Accordions and disclosure

Use accordions to reveal grouped content.

Decide whether the pattern should allow:

- One open item at a time.
- Multiple open items.

Implementation considerations:

- Use a button as the trigger.
- Expose `aria-expanded`.
- Connect the trigger to the panel with `aria-controls`.
- Keep keyboard interaction predictable.
- Animate the panel and chevron together.
- Avoid sudden scroll jumps when lower items expand.

A CSS grid-row technique can animate a panel without transitioning directly to `height: auto`:

```css
.disclosure-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 220ms ease;
}

.disclosure-panel[data-open="true"] {
  grid-template-rows: 1fr;
}

.disclosure-panel > div {
  overflow: hidden;
}
```

### 9.6 Tabs

Use tabs for related content at the same level, not as a substitute for primary navigation.

Implementation:

- Use tablist, tab and tabpanel semantics.
- Expose selected state.
- Support arrow-key navigation.
- Keep focus and selected state coordinated.
- Decide whether activation is automatic or manual.
- On mobile, ensure labels remain readable and reachable.

### 9.7 Tables

A data table is a structured data component, not merely a grid of `div` elements.

Include:

- Column headers.
- Row labels where appropriate.
- Sorting indicators.
- Pagination or virtualisation when needed.
- Empty state.
- Loading state.
- Error state.
- Responsive strategy.
- Row actions.

Use semantic `<table>`, `<thead>`, `<tbody>`, `<th>` and `<td>` for tabular data.

### 9.8 Dropdowns and select menus

Use a native `<select>` for simple choices when it meets the need.

Use a custom listbox or combobox only when richer behaviour is necessary.

A custom dropdown must handle:

- Open/close state.
- Current selection.
- Keyboard navigation.
- Escape.
- Outside click.
- Focus management.
- Viewport collision.
- Disabled options.
- Screen reader semantics.

### 9.9 Command palette

A command palette is a keyboard-first action/search interface, commonly opened with a shortcut such as `Ctrl/Cmd + K`.

Implementation requirements:

- Global shortcut that does not interfere with typing in inputs.
- Search input receives focus on open.
- Results update as the user types.
- Arrow keys move selection.
- Enter activates the selected item.
- Escape closes the palette.
- Group related commands.
- Show shortcuts beside actions.
- Provide a no-results state.

---

## 10. Forms and input patterns

Forms are task flows, not just collections of input elements.

### 10.1 Form anatomy

A well-designed field may contain:

1. Label.
2. Input control.
3. Helper text.
4. Validation message.
5. Optional character count or requirement hint.

Use a persistent visible label. Placeholder text is not a replacement for a label.

### 10.2 Input states

A field may have:

- Default.
- Hover.
- Focus.
- Filled.
- Disabled.
- Read-only.
- Invalid.
- Valid.
- Loading, when asynchronous validation applies.

Ensure each state has a clear visual treatment and appropriate semantics.

### 10.3 Validation timing

Validation can happen:

- On blur.
- While typing.
- On submit.
- After a server response.

Recommended approach:

- Validate format while typing only when it helps and does not interrupt.
- Validate required fields after the user has had a chance to interact.
- Validate the whole form on submit.
- Preserve entered values after errors.
- Place clear error messages near the relevant field.
- Provide a form-level summary for long forms.

Do not show an error before the user has meaningfully interacted unless there is a strong reason.

### 10.4 Inline validation

An error message should say:

- What is wrong.
- Why it matters, when useful.
- How to fix it.

Weak: "Invalid input."

Better: "Enter a valid email address, such as name@example.com."

Use `aria-describedby` to associate helper and error text with the field, and `aria-invalid="true"` when invalid.

### 10.5 Password fields

Useful patterns:

- Show/hide password.
- Clear password requirements.
- Strength feedback when meaningful.
- Paste support.
- Password manager compatibility.
- Avoid arbitrary restrictions that do not improve security.

Do not rely on a strength meter as the only security control.

### 10.6 OTP and verification inputs

For one-time codes:

- Support paste of the full code.
- Move focus sensibly if using segmented inputs.
- Allow keyboard navigation.
- Provide an accessible label.
- Indicate expiry and resend availability.
- Avoid preventing password managers or autofill.
- Keep error recovery straightforward.

### 10.7 Input masking

Input masks can format values such as phone numbers or card numbers.

Rules:

- Do not make valid input impossible to enter.
- Support paste.
- Preserve cursor position.
- Make the expected format clear.
- Store a normalised value where appropriate.
- Do not confuse formatting with validation.

### 10.8 Toggles and switches

Use switches for immediate on/off settings.

- Label the setting clearly.
- Make the whole control easy to activate.
- Communicate current state.
- Provide save feedback.
- Use a checkbox or switch semantic, not a decorative shape.

A toggle should not represent an action that requires a separate multi-step confirmation.

### 10.9 Sliders

Use sliders for approximate or continuous values.

- Show the current value.
- Provide a numeric input when precision matters.
- Set meaningful min, max and step.
- Make the thumb large enough to use.
- Support keyboard adjustment.
- Do not use a slider for a small number of discrete options when radio buttons are clearer.

### 10.10 Date pickers

A date picker should support:

- Clear month and year context.
- Keyboard navigation.
- Disabled dates.
- Min/max dates.
- Locale-aware date formatting.
- Clear selected state.
- Sensible default date.
- Direct text entry when appropriate.

For complex scheduling, distinguish date selection from time-zone selection.

### 10.11 File uploads

A reliable upload experience includes:

- Accepted file types and size limits.
- Drag-and-drop as an enhancement, not the only method.
- Browse button.
- Upload progress.
- Success state.
- Failure state.
- Retry.
- Remove or replace.
- Clear handling of multiple files.

Do not imply a file has been uploaded until the server confirms it.

### 10.12 Multi-step forms and steppers

Use a stepper when a task has meaningful stages.

Good practices:

- Group fields by user goal.
- Show progress and current step.
- Preserve entered data when moving backward.
- Validate at appropriate boundaries.
- Allow review before final submission when stakes are high.
- Explain why information is needed.
- Avoid splitting a short form into unnecessary steps.

### 10.13 Form autosave

Autosave should communicate whether changes are:

- Unsaved.
- Saving.
- Saved.
- Failed.
- Offline/pending.

Debounce frequent edits where appropriate, but do not hide persistence failures. Provide retry and recovery for failed saves.

---

## 11. Navigation patterns

Navigation answers two questions:

1. Where am I?
2. Where can I go next?

### 11.1 Top navigation

Useful for smaller information architectures and public websites.

Keep the number of top-level items manageable. Use clear labels and a visible active state.

### 11.2 Sidebar navigation

Useful for applications with multiple sections.

Good practices:

- Group related destinations.
- Use clear active states.
- Support collapse/expand where appropriate.
- Preserve labels when icons are ambiguous.
- Provide a mobile drawer or alternate navigation.
- Keep current location visible.

### 11.3 Bottom navigation

Useful for a small set of high-priority destinations on mobile.

Do not put every application route into a bottom bar. Use it for the most common top-level destinations.

### 11.4 Tabs

Tabs switch between peer views within a context. They should not be used to hide unrelated pages.

### 11.5 Breadcrumbs

Breadcrumbs show hierarchy and allow navigation to parent levels.

Use them when users can arrive deep in a hierarchy. Do not add them to every simple page.

### 11.6 Pagination

Use pagination when users need explicit control over result pages.

Include:

- Current page.
- Previous/next.
- Total pages or result range when available.
- Disabled boundary states.
- Stable query/filter state across pages.

### 11.7 Search experience

A complete search system includes:

- Clear search entry point.
- Query input.
- Suggestions or recent searches when useful.
- Loading state.
- Results.
- Empty state.
- No-results state.
- Error state.
- Filters and sorting where appropriate.
- Clear query/reset control.

Search should not be buried in an unrelated menu when it is the primary task on the page.

### 11.8 Filter chips

Filter chips make active filters visible.

- Display selected filters.
- Allow individual removal.
- Provide clear-all when useful.
- Keep filter state when navigating through results.
- Communicate result count updates.
- Distinguish selectable chips from removable active-filter chips.

---

## 12. Overlays and layered interfaces

Choose an overlay based on interruption level, task complexity and available screen space.

### 12.1 Modal dialogs

Use for focused tasks that require attention.

A modal should:

- Have an accessible name.
- Move focus inside when opened.
- Keep keyboard focus inside while modal.
- Close with Escape when appropriate.
- Return focus to the trigger on close.
- Prevent background interaction.
- Have a visible close/cancel path.
- Avoid excessive content and nested dialogs.

### 12.2 Drawers

Drawers reveal secondary navigation or contextual content from an edge.

Use for:

- Mobile navigation.
- Filters.
- Detail panels.
- Secondary editing surfaces.

Ensure the drawer has clear open/close behaviour and does not obscure essential actions.

### 12.3 Bottom sheets

Bottom sheets are especially useful on mobile for thumb-reachable actions.

Use for:

- Action menus.
- Filters.
- Short forms.
- Contextual options.

Avoid putting large, complex workflows into a tiny sheet.

### 12.4 Popovers

Popovers display contextual content near a trigger.

Implementation:

- Anchor to the trigger.
- Reposition when near viewport edges.
- Close on Escape.
- Manage focus according to whether content is interactive.
- Avoid clipping inside scroll containers.

### 12.5 Context menus

Context menus provide actions for a specific object.

Good practices:

- Group related actions.
- Separate destructive actions.
- Position inside the viewport.
- Support keyboard navigation.
- Support an equivalent mobile interaction such as a long press or overflow menu.
- Do not make important actions available only through right-click.

### 12.6 Toast notifications

Toasts provide brief, non-blocking feedback.

Use for:

- Saved.
- Copied.
- Sent.
- Background task completed.

Do not use a toast as the only way to communicate a critical error or an irreversible consequence.

Good toast design:

- Short message.
- Clear outcome.
- Optional action such as Undo.
- Appropriate duration.
- Accessible announcement.
- No obstruction of important controls.

---

## 13. Feedback, loading and system states

A screen is not complete when only its successful state has been designed.

For each screen and component, consider:

1. Initial.
2. Loading.
3. Empty.
4. Partial.
5. Success.
6. Error.
7. Disabled.
8. Offline or disconnected, where relevant.

Not every component needs every state. Select the states that can actually occur.

### 13.1 Loading states

Choose loading feedback based on the task.

| Situation | Suitable feedback |
|---|---|
| Very short action | Immediate visual response |
| Small asynchronous action | Button spinner or progress indicator |
| Page content loading | Skeleton or page-level loading state |
| File upload | Progress bar and file status |
| Long background task | Persistent task status and notifications |

Do not use skeletons automatically for every request. A spinner, inline status or optimistic response may be more appropriate.

### 13.2 Skeleton loading

Skeletons are useful when the final layout is known and the wait is long enough to matter.

Rules:

- Match the final content geometry.
- Avoid excessive shimmer.
- Keep animation subtle.
- Do not use a skeleton for an action that finishes almost instantly.
- Provide accessible loading status.

### 13.3 Empty states

An empty state should explain what is happening and, when possible, what to do next.

Types:

- First-use empty state.
- No search results.
- No filtered results.
- No assigned items.
- No data available.

A useful empty state includes:

- Clear explanation.
- Relevant next action.
- Optional illustration.
- A way to remove filters or create the first item.

### 13.4 Error states

An error state should explain the problem and support recovery.

Include:

- What failed.
- Whether the user's work was preserved.
- What the user can do next.
- Retry when appropriate.
- Support or escalation when necessary.

Do not expose internal stack traces or sensitive implementation details to ordinary users.

### 13.5 Optimistic UI

Optimistic UI updates the interface before the server confirms the operation.

Good for low-risk actions such as likes or simple toggles.

Implementation requirements:

- Apply the local change.
- Send the request.
- Confirm on success.
- Roll back or reconcile on failure.
- Prevent duplicate actions where needed.
- Communicate failure clearly.

Do not use optimistic UI for irreversible or high-impact operations without a deliberate recovery model.

### 13.6 Notifications

Choose the right notification surface:

- Inline message: local feedback.
- Toast: brief non-blocking outcome.
- Badge: persistent count or status.
- Banner: important page-level information.
- Dialog: decision or interruption requiring attention.
- Notification centre: persistent history.

Do not send every event through a toast.

### 13.7 Undo UX

Undo is often safer than asking for confirmation before every reversible action.

A useful pattern:

1. Perform the action.
2. Show what changed.
3. Offer Undo for a reasonable period.
4. Restore the prior state if selected.
5. Confirm when the undo succeeds.

Undo must be real: the underlying operation must remain reversible during the offered window.

---

## 14. Interaction patterns

### 14.1 Hover interactions

Hover is a desktop enhancement, not a universal interaction model.

- Do not hide essential actions behind hover.
- Provide focus-visible equivalents.
- Provide touch equivalents.
- Avoid hover traps where a submenu closes while the pointer moves toward it.
- Use subtle changes in surface, border or elevation.

### 14.2 Focus states

Keyboard users need to know where they are.

```css
:where(button, a, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 3px;
}
```

Do not remove outlines without providing an equivalent visible focus indicator.

### 14.3 Pressed states

A pressed state confirms that an action has been activated.

Use subtle changes such as:

- Background change.
- Border change.
- Small scale adjustment.
- Shadow reduction.

Avoid large movement that makes the interface feel unstable.

### 14.4 Drag and drop

Use drag and drop for spatial rearrangement or direct manipulation.

Requirements:

- Visible drag handle when appropriate.
- Clear drop target.
- Drag preview.
- Insertion indicator.
- Keyboard alternative.
- Touch support.
- Cancel behaviour.
- Persistence feedback.
- Recovery if the save fails.

Do not make drag and drop the only way to reorder items. Provide accessible alternatives such as Move up/down actions.

### 14.5 Swipe actions

Swipe actions can expose contextual actions on touch devices.

Good practices:

- Provide a visible alternative.
- Make thresholds forgiving.
- Avoid accidental destructive actions.
- Support undo.
- Keep swipe behaviour consistent.
- Do not conflict with normal page scrolling.

### 14.6 Bulk actions

Bulk actions require a selection model.

Include:

- Row selection.
- Select all on page.
- Clear selection.
- Selected item count.
- Bulk action toolbar.
- Confirmation for high-impact actions.
- Partial success and failure handling.

Clarify whether Select all means the current page or every matching result.

### 14.7 Inline editing

Inline editing lets users modify content in place.

Include:

- Clear edit affordance.
- Input focus on activation.
- Enter to save where appropriate.
- Escape to cancel.
- Visible save/cancel state for complex edits.
- Validation.
- Saving and failure feedback.
- Preservation of the original value on cancel.

### 14.8 Autosave and save indicators

Never show "Saved" before persistence is confirmed.

Useful states:

- Editing.
- Unsaved changes.
- Saving.
- Saved.
- Save failed.
- Offline changes pending.

### 14.9 Disabled buttons

A disabled button should not leave users guessing.

- Explain the missing requirement nearby.
- Keep the reason discoverable.
- Do not use disabled state when the action can instead be attempted and validated.
- Ensure disabled controls remain understandable to assistive technology.

### 14.10 Destructive actions

Destructive actions include delete, revoke, reset and remove.

Use a risk-based approach:

- Low-risk reversible action: Undo may be enough.
- High-impact reversible action: Confirmation with clear consequences.
- Irreversible action: Strong confirmation, potentially typed confirmation.
- Bulk destructive action: Show the exact scope.

Keep destructive actions separate from routine actions and describe what will be lost.

### 14.11 Command shortcuts

Keyboard shortcuts help frequent users.

- Display shortcuts next to relevant commands.
- Avoid common browser and assistive technology conflicts.
- Provide a discoverable command list.
- Respect platform conventions.
- Ensure every important action remains available without a shortcut.

---

## 15. Motion and animation

Motion should explain state changes, preserve spatial relationships and provide feedback. It should not exist only to make a page move.

### 15.1 Motion categories

| Category | Purpose | Example |
|---|---|---|
| Feedback | Confirm interaction | Button press |
| Transition | Connect interface states | Dialog opening |
| Spatial | Explain movement | Drawer entering |
| Attention | Draw attention carefully | New notification |
| Progress | Communicate ongoing work | Upload progress |
| Ambient | Add subtle atmosphere | Background movement |

### 15.2 Duration

Illustrative starting ranges:

| Motion | Typical starting range |
|---|---:|
| Hover colour change | 100–160ms |
| Button press | 80–140ms |
| Tooltip | 120–200ms |
| Small popover | 140–220ms |
| Dropdown | 160–240ms |
| Modal | 180–280ms |
| Drawer | 220–360ms |
| Large page transition | 250–450ms |

These are starting points, not universal rules. Tune based on distance, complexity and user context.

### 15.3 Easing curves

Easing controls acceleration and deceleration.

- Ease-out: an element enters and settles.
- Ease-in: an element exits.
- Ease-in-out: an element moves between two states.
- Linear: constant progress, useful for some progress indicators.

Example tokens:

```css
:root {
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in: cubic-bezier(0.7, 0, 0.84, 0);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
}
```

### 15.4 Animate related elements together

If a panel opens and its chevron rotates, coordinate their timing and easing.

When related elements move at noticeably different speeds, the interaction can feel disconnected.

### 15.5 Prefer transform and opacity

For many animations, `transform` and `opacity` are more efficient than animating layout properties.

```css
.popover {
  opacity: 0;
  transform: translateY(6px) scale(0.98);
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.popover[data-open="true"] {
  opacity: 1;
  transform: translateY(0) scale(1);
}
```

Avoid animating expensive properties across large areas without profiling.

### 15.6 Scroll-driven animation

Scroll-driven effects can communicate progress or reveal content.

Use them sparingly:

- Reading progress.
- Section transitions.
- Subtle parallax.
- Sticky visual storytelling.

Do not make essential content dependent on an animation triggering correctly.

### 15.7 Reduced motion

Respect user preferences.

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

For complex motion, provide a deliberate reduced-motion alternative rather than relying only on a global override.

### 15.8 Motion anti-patterns

Avoid:

- Animating every element on page load.
- Long delays before users can interact.
- Bouncy motion for serious workflows.
- Large movement for small state changes.
- Motion that causes layout shifts.
- Hover-only animations.
- Continuous animation that distracts from content.
- Ignoring reduced-motion preferences.

---

## 16. Content design and microcopy

Words are part of the interface.

### 16.1 Microcopy

Microcopy includes:

- Button labels.
- Field instructions.
- Error messages.
- Empty-state descriptions.
- Confirmation text.
- Tooltips.
- Loading messages.

Good microcopy is:

- Specific.
- Concise.
- Action-oriented.
- Consistent.
- Respectful.
- Clear about consequences.

Examples:

| Weak | Better |
|---|---|
| Submit | Create workspace |
| Error | We couldn't save your changes |
| Are you sure? | Delete this project permanently? |
| Invalid | Enter a valid email address |
| Done | Changes saved |

### 16.2 Labels

Use familiar words. Avoid internal database or engineering terminology unless the audience expects it.

### 16.3 Confirmation copy

A confirmation should state the action and consequence.

Weak: "Are you sure?"

Better: "Delete this workspace? Members will lose access to its projects."

### 16.4 Peak-end principle

People may remember particularly important moments and how an experience ends.

Pay attention to:

- First successful action.
- Clear completion.
- Recovery after failure.
- Confirmation after important work.

Do not use this principle to manipulate users into decisions.

### 16.5 Serial position

Users often remember the beginning and end of a sequence more readily than the middle.

For long lists or onboarding:

- Put the most important information early.
- Keep the sequence structured.
- Reinforce critical information near completion.

---

## 17. Common product flows

These are reusable flow patterns. Adapt them to the task rather than copying them mechanically.

### 17.1 Authentication

Typical flow:

1. Sign in or sign up.
2. Enter credentials or choose identity provider.
3. Validate input.
4. Handle verification if required.
5. Handle errors and recovery.
6. Redirect to the intended destination.

UX requirements:

- Password manager support.
- Clear password visibility control.
- Forgot-password path.
- Accessible error messages.
- Loading feedback.
- Rate-limit messaging where appropriate.
- Avoid revealing whether an account exists when that creates a security risk.

### 17.2 Onboarding

Good onboarding helps users reach meaningful value.

- Ask only for information needed now.
- Use progressive disclosure.
- Explain permissions before requesting them.
- Allow skipping optional steps.
- Show progress when there are multiple stages.
- End with a meaningful first action.

### 17.3 Checkout

A checkout should reduce uncertainty.

- Show total cost clearly.
- Explain shipping, taxes and fees.
- Preserve entered information.
- Validate payment details.
- Communicate payment processing.
- Prevent accidental duplicate submission.
- Provide a clear order confirmation and receipt.

### 17.4 Search and discovery

A discovery flow may include:

1. Search entry.
2. Query suggestions.
3. Results.
4. Filters.
5. Sorting.
6. Detail view.
7. Action or conversion.

Keep query and filter state stable when users return from a detail view.

### 17.5 Settings

Group settings by user task, not by internal database structure.

A settings page should include:

- Search for large settings areas.
- Clear grouping.
- Immediate save for low-risk toggles.
- Explicit save/cancel for higher-impact fields.
- Modified indicators.
- Per-setting reset where useful.
- Advanced options behind disclosure.
- Destructive actions separated from routine preferences.

### 17.6 CRUD interfaces

For create, read, update and delete workflows:

- Create: clear entry point, validation, success feedback.
- Read: useful hierarchy, filters and search.
- Update: inline or dedicated editing with save state.
- Delete: consequence-aware confirmation or undo.

---

## 18. Data-heavy interfaces

### 18.1 Dashboard design

A dashboard should answer the user's most important questions quickly.

Use:

- A clear page title.
- Key metrics with context.
- Relevant trends.
- Filters with visible scope.
- Useful date ranges.
- Clear data freshness.
- Empty and error states.

Avoid adding charts simply to fill space.

### 18.2 Metric cards

A metric card should make the number understandable.

Include:

- Metric name.
- Value.
- Unit.
- Comparison period when useful.
- Trend direction.
- Context or definition.

Do not use red/green alone to communicate performance.

### 18.3 Charts

Choose chart type based on the question:

| Question | Suitable chart |
|---|---|
| Compare categories | Bar chart |
| Show change over time | Line chart |
| Show composition | Stacked bar or carefully chosen part-to-whole chart |
| Show distribution | Histogram or box plot |
| Show relationship | Scatter plot |
| Show geographic pattern | Map, when location is meaningful |

Chart UX requirements:

- Label axes.
- Include units.
- Use honest scales.
- Provide readable legends.
- Distinguish series beyond colour where possible.
- Provide tooltips with useful precision.
- Support small screens.
- Offer a table or text alternative for important data.

### 18.4 Data tables

A useful data table needs:

- Clear column labels.
- Appropriate alignment.
- Sort state.
- Search and filters.
- Pagination or virtualisation for large datasets.
- Row selection when needed.
- Bulk action feedback.
- Responsive behaviour.
- Empty, loading and error states.

Do not display every field simply because the database contains it. Prioritise fields according to user tasks.

### 18.5 Filters

Filters should make their effects understandable.

- Display active filters.
- Show result counts where useful.
- Provide clear reset.
- Preserve state.
- Avoid hiding commonly used filters.
- Use appropriate controls for the data type.

---

## 19. Accessibility implementation

Accessibility is part of implementation, not a final decorative pass.

### 19.1 Semantic HTML

Use the element that matches the purpose:

- `<button>` for actions.
- `<a>` for navigation.
- `<nav>` for navigation regions.
- `<main>` for main content.
- `<header>` and `<footer>` for structural regions.
- `<form>` for data submission.
- `<label>` for inputs.
- Headings in a logical hierarchy.

### 19.2 Keyboard access

Test:

- Tab.
- Shift + Tab.
- Enter.
- Space.
- Escape.
- Arrow keys where expected.
- Home and End where expected.

Do not create keyboard traps except for intentionally modal interactions, where focus is managed and restored correctly.

### 19.3 Focus management

When a dialog opens:

1. Move focus into the dialog.
2. Keep focus within it while modal.
3. Allow dismissal where appropriate.
4. Restore focus to the invoking control when it closes.

For route changes, consider where focus should move so users understand the new page context.

### 19.4 Screen reader support

- Give controls accessible names.
- Associate labels and descriptions.
- Use live regions for important asynchronous updates.
- Do not add ARIA where native HTML already provides the required semantics.
- Keep status and error messages understandable out of context.

### 19.5 Images

- Provide meaningful alternative text for informative images.
- Use empty alt text for decorative images.
- Do not put essential text only inside images.
- Ensure image controls have accessible names.

### 19.6 Accessibility testing

Use a combination of:

- Keyboard-only testing.
- Screen reader testing.
- Automated checks.
- Contrast checking.
- Zoom and reflow testing.
- Reduced-motion testing.
- Real user testing where possible.

Automated tools find some issues, not all issues.

---

## 20. React implementation architecture

This section focuses on practical web implementation. The UX principles apply beyond React, but the examples use React-oriented concepts.

### 20.1 Component responsibilities

Prefer components with clear responsibilities:

- Primitive: Button, Input, Checkbox.
- Composite: SearchField, DatePicker, DataTable.
- Pattern: FilterPanel, CommandPalette, SettingsSection.
- Page: DashboardPage, ProjectSettingsPage.

Avoid components that own unrelated concerns.

### 20.2 Component API design

Prefer explicit variants and predictable props.

Example API:

```jsx
<Button variant="primary" size="md" loading={isSaving}>
  Save changes
</Button>
```

Avoid a large collection of boolean props that can create contradictory combinations.

### 20.3 State ownership

Keep state as close as possible to the components that need it.

Use:

- Local component state for local UI.
- Shared state for coordinated components.
- URL state for shareable filters, tabs or search queries where appropriate.
- Server state tools for remote data and caching.

Do not put every UI state into one global store.

### 20.4 Controlled and uncontrolled inputs

Controlled inputs are useful when React needs to coordinate the current value.

Uncontrolled inputs can be simpler for forms where the DOM can manage the value until submission.

Choose based on requirements rather than habit.

### 20.5 Separate server state from UI state

Server state includes:

- Fetched records.
- Cached responses.
- Mutation status.
- Server errors.

UI state includes:

- Open menu.
- Selected tab.
- Expanded accordion.
- Dialog visibility.
- Local draft state.

Treating these as separate concerns makes interfaces easier to reason about.

### 20.6 Loading and error boundaries

Handle failures at the correct level:

- Field-level validation for input errors.
- Component-level fallback for local data failures.
- Page-level error state for page data.
- Application-level error boundary for unexpected rendering failures.

### 20.7 Avoid unnecessary rerenders

- Keep state local where possible.
- Avoid recreating expensive derived data unnecessarily.
- Use memoisation when profiling shows a benefit.
- Avoid premature optimisation.
- Virtualise genuinely large lists.
- Keep component boundaries meaningful.

### 20.8 Use established primitives

For complex accessible interactions, consider established component libraries or headless primitives rather than implementing focus management, keyboard behaviour and ARIA patterns from scratch.

Examples of ecosystem options include Radix UI, React Aria, shadcn/ui and the native HTML platform. Evaluate their current APIs, accessibility behaviour and project compatibility before adoption.

---

## 21. CSS implementation techniques

### 21.1 Prefer layout primitives

Use:

- Flexbox for one-dimensional alignment.
- Grid for two-dimensional layout.
- `gap` for consistent spacing.
- `minmax()` for flexible tracks.
- `clamp()` for fluid sizing.
- Container queries for context-aware components.

Avoid using absolute positioning for ordinary page layout.

### 21.2 Use logical properties

Prefer:

- `margin-inline`.
- `padding-block`.
- `inset-inline-start`.
- `border-inline-start`.

Logical properties adapt better to different writing directions.

### 21.3 Use `:focus-visible`

This lets keyboard focus receive a visible indicator without necessarily displaying the same treatment for every pointer interaction.

### 21.4 Use `:has()` carefully

`:has()` can style a parent based on its descendants or state.

```css
.field:has(input:focus-visible) {
  border-color: var(--color-primary);
}
```

Use it when it simplifies the styling model. Check browser support for the environments you target.

### 21.5 Use data attributes for state styling

```css
.menu-item[data-active="true"] {
  background: var(--color-surface-raised);
}
```

Data attributes can make component states explicit and easy to inspect.

### 21.6 Avoid specificity wars

- Prefer low-specificity selectors.
- Use component classes.
- Avoid deeply nested selectors.
- Avoid repeated `!important`.
- Keep variants predictable.
- Consider CSS layers for larger stylesheets.

### 21.7 Avoid layout shift

Reserve space for images, media and asynchronous content.

```css
.thumbnail {
  aspect-ratio: 16 / 9;
  object-fit: cover;
}
```

Use explicit dimensions or aspect ratios where possible.

---

## 22. UX audit and quality assurance

A UX audit evaluates whether the interface is understandable, usable, consistent and robust.

### 22.1 Audit dimensions

#### Intent
- Is the user goal clear?
- Does the screen support that goal?
- Is the primary action obvious?

#### Hierarchy
- Is the most important information prominent?
- Are secondary actions less prominent?
- Is content grouped logically?

#### Visual system
- Are tokens used consistently?
- Are typography and spacing coherent?
- Are surfaces and borders intentional?
- Does the interface have a recognisable visual character?

#### Interaction
- Do controls look interactive?
- Are hover, focus, pressed and disabled states implemented?
- Is keyboard behaviour correct?
- Does mobile have equivalent interactions?

#### State completeness
- Are loading, empty, error and success states covered?
- Are partial and offline states handled when relevant?
- Is user work preserved after failure?

#### Forms
- Are labels persistent?
- Is validation helpful?
- Are errors recoverable?
- Are defaults sensible?

#### Motion
- Does motion communicate something?
- Are timing and easing consistent?
- Is reduced motion respected?
- Does animation avoid layout instability?

#### Responsive
- Does the layout adapt rather than merely shrink?
- Are tables and navigation usable?
- Are touch targets adequate?
- Does content remain readable?

#### Accessibility
- Is semantic HTML used?
- Can the interface be operated by keyboard?
- Is focus visible?
- Are contrast and accessible names adequate?

### 22.2 Severity levels

| Severity | Meaning | Example |
|---|---|---|
| Critical | Blocks a core task or creates serious risk | Submit action cannot be reached |
| High | Major usability or accessibility problem | Dialog traps focus incorrectly |
| Medium | Causes friction or confusion | Important action is hidden |
| Low | Polish or consistency issue | Slightly inconsistent radius |

Fix task-blocking and accessibility issues before decorative polish.

### 22.3 Practical testing scenarios

Test with realistic scenarios:

- First-time user with no data.
- Returning user with existing data.
- Slow network.
- Failed network request.
- Invalid form input.
- Very long content.
- Very short content.
- Small mobile screen.
- Keyboard-only use.
- Reduced motion.
- Large text or zoom.
- Permission denied.
- Destructive action cancelled.
- Partial bulk-action failure.

---

## 23. Practical implementation checklist

Use this checklist before considering a screen complete.

### Before implementation

- [ ] User and task are understood.
- [ ] Primary action is defined.
- [ ] Information hierarchy is defined.
- [ ] Interaction pattern is selected for a reason.
- [ ] Responsive behaviour is planned.
- [ ] Relevant states are listed.
- [ ] Design tokens are identified.

### Visual design

- [ ] Typography scale is consistent.
- [ ] Spacing follows a system.
- [ ] Colour roles are defined.
- [ ] Contrast is checked.
- [ ] Borders and shadows have a purpose.
- [ ] Alignment and grid are consistent.
- [ ] Visual hierarchy is clear.

### Components

- [ ] Component variants are defined.
- [ ] Hover state exists where relevant.
- [ ] Focus-visible state exists.
- [ ] Pressed state exists where relevant.
- [ ] Disabled state is understandable.
- [ ] Loading state is implemented where needed.
- [ ] Semantic HTML is used.

### Forms and data

- [ ] Labels are persistent.
- [ ] Helper text is associated correctly.
- [ ] Validation timing is appropriate.
- [ ] Errors explain recovery.
- [ ] Loading and empty states exist.
- [ ] Server failures preserve user work where possible.
- [ ] Save confirmation reflects actual persistence.

### Motion

- [ ] Motion has a purpose.
- [ ] Timing is consistent.
- [ ] Related elements move together.
- [ ] Reduced motion is supported.
- [ ] Animation does not block interaction.

### Responsive and accessibility

- [ ] Mobile layout is intentionally designed.
- [ ] Touch targets are adequate.
- [ ] Keyboard flow works.
- [ ] Focus is visible and managed.
- [ ] Screen reader names and states are available.
- [ ] Contrast is sufficient.
- [ ] Zoom and reflow are usable.

### Final quality

- [ ] No dead controls.
- [ ] No misleading status messages.
- [ ] No accidental destructive actions.
- [ ] No avoidable layout shifts.
- [ ] No horizontal overflow at target sizes.
- [ ] Empty, error and slow-network scenarios tested.
- [ ] Visual consistency checked across related screens.

---

## 24. Reference pattern index

The following index organises the 76 patterns listed in the DesignMotionHQ library at the time this guide was prepared. The descriptions below are concise topic labels, not reproductions of the original video scripts.

For detailed demonstrations and source-specific implementation notes, use the original pattern pages.

### 24.1 Fundamentals and visual design

| Pattern | What to study |
|---|---|
| Visual Hierarchy | Establishing priority through scale, contrast, weight and position |
| Proximity Rule | Grouping related content through spacing |
| Gestalt Laws | How people perceive visual relationships |
| Grid System | Consistent alignment and responsive columns |
| Golden Ratio | Proportional composition as an optional design tool |
| Serial Position | Ordering information for recall |
| Von Restorff Effect | Making one important item distinct |
| Perfect Card | Card composition, hierarchy and visual polish |
| Shadow Elevation | Using shadow to communicate depth |
| Depth Layers | Creating depth with surface values and borders |
| Border Radius | Consistent shape language |
| Gradient Design | Controlled gradient use |
| Icon Design Rules | Consistent, recognisable iconography |
| Dark Mode | Theme-aware surfaces and contrast |
| Color Accessibility | Contrast and non-colour status cues |
| Design Tokens | Reusable visual decisions |
| Reverse-Engineered Linear | Dense, restrained interface styling |
| De-AI Landing Hero | Avoiding generic, template-like visual decisions |
| Landing Page Skeleton | Structuring landing-page sections |

### 24.2 Motion

| Pattern | What to study |
|---|---|
| Animation Timing | Choosing appropriate durations |
| Easing Curves | Controlling acceleration and deceleration |
| Card Hover Anatomy | Coordinated card interaction states |
| Scroll-Driven Animations | Motion linked to scroll position |

### 24.3 Feedback and system states

| Pattern | What to study |
|---|---|
| Doherty Threshold | Perceived response time and feedback |
| Empty States | First-use and no-result experiences |
| Error States | Clear failure and recovery |
| Loading States System | Choosing the right loading treatment |
| Skeleton Loading | Placeholder geometry and perceived waiting |
| Toast Notifications | Non-blocking feedback |
| Notification System | Choosing the correct notification surface |
| Optimistic UI | Updating before server confirmation |
| Undo UX | Reversing an action safely |
| Peak-End Rule | Designing important moments and endings |
| Zeigarnik Effect | Communicating incomplete tasks and progress |

### 24.4 Forms and inputs

| Pattern | What to study |
|---|---|
| Form Field States | Default, focus, invalid, disabled and other states |
| Form Validation Timing | When and how to validate |
| Password Field UX | Password visibility, requirements and feedback |
| OTP Input | One-time code entry and paste support |
| Input Masking | Formatting structured input |
| Toggle Anatomy | Switch behaviour and state feedback |
| Range Sliders | Precision, touch and value feedback |
| Date Pickers | Calendar selection and navigation |
| Color Picker UX | Palette selection and contrast |
| File Upload UX | Upload, progress, failure and retry |
| Stepper Wizard | Multi-step form structure |
| Settings System | Grouping, applying and resetting preferences |

### 24.5 Navigation and content

| Pattern | What to study |
|---|---|
| Navigation Patterns | Desktop and mobile navigation choices |
| Tabs System | Switching between peer views |
| Pagination | Navigating large result sets |
| Microcopy | Clear labels, instructions and feedback |
| Content Empty States | Communicating missing content |

### 24.6 Interactions and components

| Pattern | What to study |
|---|---|
| CSS Has Selector | Styling parent components based on internal state |
| Bulk Actions | Selection, scope and batch feedback |
| Disabled Buttons | Explaining unavailable actions |
| Hover Trap | Keeping nested menus usable |
| Behind the Button | Complete asynchronous action lifecycle |
| Inline Editing | Editing content in place |
| Live Cursors | Presence and collaborative feedback |
| Destructive Actions | Preventing accidental data loss |
| Context Menu | Contextual action menus |
| Drag and Drop | Direct manipulation and reordering |
| Dropdown Design | Selection menus and keyboard behaviour |
| Star Rating | Hover, selection and half-value handling |
| Tooltip Design | Contextual help |
| Swipe Actions | Touch-based contextual actions |
| Bottom Sheets | Mobile-friendly contextual surfaces |
| Command Palette | Keyboard-first search and actions |
| Filter Chips | Visible and removable active filters |
| Accordion Disclosure | Expandable content and state semantics |
| Data Table | Structured, sortable and responsive data |
| Modal Hierarchy | Choosing the correct overlay |
| Focus States | Visible keyboard navigation |

> The library's category counts and individual pattern inventory may change. Check the live library for the current list.

---

## 25. Further learning and source links

### Primary reference

- [DesignMotionHQ UX Pattern Library](https://designmotionhq.com/patterns) — the pattern catalogue and written breakdowns.
- [DesignMotionHQ home](https://designmotionhq.com/) — product context and related design resources.

### Standards and implementation references

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) — accessibility success criteria.
- [WAI-ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) — interaction semantics and keyboard patterns.
- [MDN CSS](https://developer.mozilla.org/en-US/docs/Web/CSS) — CSS implementation reference.
- [MDN HTML](https://developer.mozilla.org/en-US/docs/Web/HTML) — semantic HTML reference.
- [MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) — reduced-motion media query.
- [web.dev](https://web.dev/) — performance, accessibility and modern web practices.
- [React documentation](https://react.dev/learn) — React component and state fundamentals.
- [Radix UI](https://www.radix-ui.com/primitives) — accessible component primitives.
- [React Aria](https://react-spectrum.adobe.com/react-aria/) — accessible interaction primitives.

---

## Final principle

A strong interface is not the one with the most effects, the most gradients or the most components.

It is the one where:

- The user understands what the screen is for.
- The next action is clear.
- The visual hierarchy reflects the task.
- Every control behaves predictably.
- Every important state is accounted for.
- Motion communicates rather than distracts.
- The interface works across devices and input methods.
- Accessibility is part of the implementation.
- The design system remains consistent as the product grows.

**Build the interaction correctly first. Establish the visual system second. Add polish only when it improves clarity, feedback or usability.**

---

## Appendix A — Pattern pages supplied for client-side work

The developer supplied these DesignMotionHQ pattern pages on 2026-12-09 and asked for client-side work to follow them, plus any other patterns that prove useful. **Pages are read when the slice that needs them is built, and what changes is recorded here** ([S40](../01-product/research/bibliography.md) covers the index only; the eleven foundations pages were read for Slice 1 (A.1) and the eleven Slice 2 pages for the request form (A.2); the other rows are still unread). Record anything that changes a rule here or in the [UI/UX guidelines](ui-ux-guidelines.md). The grouping below is a suggested starting set (judgement), not a commitment.

| Where it applies | Pattern pages (all under `https://designmotionhq.com/patterns/`) |
|---|---|
| Every slice (foundations) | `design-tokens`, `focus-states`, `grid-system`, `proximity-rule`, `gestalt-laws`, `z-index-mastery`, `border-radius`, `depth-layers`, `shadow-elevation`, `dark-mode`, `icon-design-rules` |
| Slice 2 — guest request flow | `form-field-states`, `form-validation-timing`, `input-masking`, `stepper-wizard`, `loading-states-system`, `skeleton-loading`, `toast-notifications`, `microcopy`, `peak-end-rule`, `zeigarnik-effect`, `notification-system` |
| Slice 3 — owner inbox on a phone | `bottom-sheets`, `swipe-actions`, `data-table`, `filter-chips`, `modal-hierarchy`, `search-experience-system`, `pagination`, `tabs-system`, `navigation-patterns`, `tooltip-design`, `command-palette` |
| Slice 5 — public brand site | `landing-page-skeleton`, `perfect-card`, `card-hover-anatomy`, `scroll-driven-animations`, `gradient-design`, `golden-ratio`, `von-restorff`, `serial-position` |
| Later or only if needed | `password-field-ux`, `otp-input` (authentication, [ADR-0007](../05-architecture/adr/0007-authentication-strategy.md)), `file-upload-ux` (reference photos, [ADR-0009](../05-architecture/adr/0009-media-storage-and-delivery.md)), `range-sliders`, `toggle-anatomy`, `color-picker-ux` |

Index: <https://designmotionhq.com/patterns>.

### A.1 Foundations pages read for Slice 1 (December 2026)

The eleven pages in the "Every slice" row were read before the Slice 1 pages (services list, availability viewer) were built. The pages could not be fetched directly: the site is reachable only after it has appeared in a web search result, and the pattern pages are then fetched one by one from the index. What each page said, and what was done with it:

| Page | What the page says (key insights) | Applied in Slice 1 | Changes a rule here? |
|---|---|---|---|
| `design-tokens` | Three layers; names describe meaning, not value; values snap to a scale; dark mode swaps the token set | Semantic colour, spacing and radius tokens in `globals.css`, named as in the [design system](design-system.md); dark mode swaps the colour set under `prefers-color-scheme` | No. It confirms the design system's token architecture; Slice 1 builds the semantic layer only |
| `focus-states` | A ring needs 2px thickness, a 2px offset and contrast on light and dark; `:focus-visible` separates keyboard from mouse; focus follows DOM order, so keep it in step with the visual order; a skip link is the first element, hidden until focused; trap focus in a modal and return it on close; never remove the outline without a replacement | A 3px ring with a 3px offset on links, buttons, inputs and checkbox rows, using the `focus-ring` colour; the skip link is the first focusable element; DOM order is the reading order | **Yes, two.** The ring is now defined for form controls, not only links and buttons, and uses a colour role instead of `currentColor` so it keeps its contrast on both colour sets. The Slice 0 size (3px with a 3px offset) is kept: it is thicker than the page's 2px with a 2px offset, which only strengthens it. *Not from the page:* a checkbox row draws one ring around the whole row, label included (`:has(input:focus-visible)`), so the label is never left outside the ring; this was a decision of ours |
| `proximity-rule` | Gaps inside a group are smaller than gaps between groups (about 12px inside, about 40px between sections); space groups before reaching for borders | `space-3` (12px) inside a group, `space-10` (40px) between groups; no divider lines | **Yes.** The design system's proximity ordering gains its first pixel values |
| `grid-system` | A 12-column grid with 24px gutters, balanced; columns collapse 12, 6, 4, 1 as the screen narrows | A single content column no wider than 40rem; time chips use `auto-fill` tracks | **Deferred.** The 12-column grid is for the public site's layouts (Slice 5); a one-column reading measure suits a list and a form |
| `gestalt-laws` | Closure; similarity (a shared colour, shape or size reads as a group); continuity (align related items on a shared axis); figure-ground (dim what is behind a modal); common region (a shared border or container groups items) | Each service is one card (common region); the times of one date sit under one heading; times share one shape and size (similarity); everything aligns to the left edge (continuity) | No. Figure-ground applies with the first modal |
| `dark-mode` | Base near-black, not `#000`; surfaces lighter as they rise; off-white text, never pure white; desaturated accents; hierarchy by text opacity | `#121212` base, `#1e1e20` surface, `#e4e4e6` text, a lighter, softer link colour; every pair measured (see the stylesheet header) | **Yes.** Slice 0 relied on the browser's system colours (`Canvas`, `CanvasText`); the page's rules are now explicit values |
| `border-radius` | One scale: 4, 8, 12, 16, 24 (tooltips 4, inputs 8, cards 12, modals 16, panels 24); inner radius = outer radius minus padding | `radius-sm` 4px, `radius-md` 8px (inputs, buttons, time chips), `radius-lg` 12px (cards), `radius-xl` 16px; 24px held back for large surfaces | **Yes.** The design system's "one scale" now has values |
| `z-index-mastery` | `z-index` only ranks positioned elements inside one stacking context; a bigger number cannot beat what its parent already lost to; a 9999 arms race is a symptom; `isolation: isolate` contains a component's layers | Nothing in Slice 1 overlaps, so no layer is used | No. Applies from Slice 2, with the first overlay. The design system's documented layer scale already forbids ad-hoc values |
| `depth-layers` | Three properties give depth: layered shadows (tight about 2px, mid about 12px, wide about 32px), parallax at different speeds per layer, and a small lift on hover (`translateZ` and about 3% scale) | Slice 1 is flat: cards use a surface colour, not a shadow | No. Applies when lifted items arrive; hover lift stays an enhancement, as the design system already says |
| `shadow-elevation` | Stack a contact shadow (about `0 1px 3px`), a mid-distance and a wide soft shadow; an accent-tinted glow can carry the brand; elevation signals hierarchy: the more important, the more lifted | None | **Deferred.** The accent-tinted glow needs the brand colour, which is undecided (Q-006). Elevation is reserved for menus, sheets, dialogs and lifted items, as the design system says |
| `icon-design-rules` | Snap icons to a 24px grid (16px for dense interfaces); one 2px stroke weight across the set; one fixed bounding box; round shapes 5 to 8% larger than square ones so they match optically; commit to fill or outline for the whole set | No icons yet | No. Applies when the first icons arrive |

Two additions came from the work rather than from a page: the design system's `border-subtle` is for decorative dividers, so control boundaries (input and button borders, which need 3:1 against the surface) use a separate `border-control` role; and every touch target in the picker and the navigation is at least 44px tall.

### A.2 Slice 2 pages read for the request form (December 2026)

All eleven pages in the "Slice 2" row were read for the request form, the confirmation and their states.

| Page | What the page says (key insights) | In the request form | Changes a rule here? |
|---|---|---|---|
| `form-validation-timing` | Check on blur, not on every keystroke; once a field has erred, check it live; confirm a correct field with a tick | Name, email and phone are checked on leaving them (with JavaScript, using the server's own schema), live once wrong, with a tick when they pass; an empty field is left until the form is sent | **Yes:** a passed field shows a tick. The empty-field exception is ours |
| `form-field-states` | Six states; label above and hint below; errors in colour, icon and words; success inside the field; loading shows a spinner and blocks input | Label above; error with a mark, words and a bar; tick inside the field; the Send button disables and spins | No. **Not applied:** the hint sits above its field, not below, so a phone keyboard cannot cover it |
| `input-masking` | Group long numbers, keep the caret still, check on blur, clean pasted separators, store the raw value | No mask; spaces, hyphens, dots and brackets are accepted and the number is stored as E.164 | No. It agrees with "never block valid input with a rigid mask" |
| `stepper-wizard` | Chunk long forms, show progress, check within each step, keep data across back and refresh | Four numbered headings (Services, Times, Your details, Check and send); the services step is its own request and the rest is one form | No. **Not applied:** separate screens per step; a short form stays on one page, which also works without JavaScript |
| `loading-states-system` | Match the indicator to the wait; a spinner for a short save; show nothing under about 300 ms | A spinner and "Sending…" in the button at once | No. **Not applied:** the 300 ms delay; the guidelines ask for an immediate state on submit |
| `skeleton-loading` | Skeletons for content of known shape; none under 300 ms | None: the pages arrive rendered from the server | No |
| `toast-notifications` | Toasts that do not block; critical errors stay until acknowledged | No toasts: errors stay on the page, in a summary and beside their fields | No |
| `microcopy` | Buttons name the outcome; errors say what to do next; empty states offer a step; plain words | "Show times", "Send my request"; a taken time is named with nearby ones; an empty date range says how to look later | No |
| `peak-end-rule` | The ending weighs most: end warmly, not with a cold confirmation or an error | The confirmation thanks the guest and says what happens next and by when | No. **Not applied:** celebration effects, while the brand is undecided |
| `zeigarnik-effect` | Unfinished progress pulls people back | Not used: no progress meters or nudges | No |
| `notification-system` | Match the surface to the severity; do not over-escalate | Inline messages and one summary; no modals | No |
