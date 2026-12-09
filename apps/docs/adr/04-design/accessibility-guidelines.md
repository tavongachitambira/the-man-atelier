# Accessibility Guidelines

> **Purpose:** Make WCAG 2.2 AA the working standard for both the public site and the admin, with concrete implementation and test rules.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed. WCAG 2.2 and WAI-ARIA APG are standards named for implementation and **not re-fetched** in this pass ([bibliography §G](../01-product/research/bibliography.md)); confirm criterion wording at build time. Whether Indian law mandates this for a private site was **not verified**.
> **Related:** [UI/UX guidelines](ui-ux-guidelines.md) · [NFR-A11Y-001](../02-requirements/non-functional-requirements.md) · [Quality gates](../09-testing-and-quality/quality-gates.md)

## 1. Why

Inclusion, usability for everyone on small screens and poor connections, SEO overlap (semantic structure, alt text), and risk reduction.

## 2. Rules

| Area | Requirement |
|---|---|
| Structure | Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1`, logical heading order, skip link, page `lang`. |
| Keyboard | Everything operable by keyboard; visible `:focus-visible` indicator with sufficient contrast; focus never hidden behind sticky bars (WCAG 2.2 *focus not obscured*); logical tab order; no traps outside modals. |
| Targets | Design standard 44×44 CSS px (WCAG 2.2 minimum is smaller); spacing between adjacent targets. |
| Contrast | 4.5:1 normal text, 3:1 large text and UI components/focus rings, checked on real backgrounds including over photography (use scrims). |
| Colour | Never the only carrier of meaning; statuses use text + icon + colour. |
| Forms | Persistent labels; instructions and errors tied with `aria-describedby`; `aria-invalid`; error summary on submit with focus moved to it; no re-entry of information already given (WCAG 2.2 *redundant entry*); autofill attributes. |
| Authentication | No cognitive-function tests; allow paste into code fields; passkeys and magic links support WCAG 2.2 *accessible authentication*. |
| Dragging | Any drag interaction (e.g. reordering portfolio) has a button alternative (move up/down). |
| Overlays | Accessible name, focus moved in and restored, Escape, inert background; bottom sheets follow dialog semantics. |
| Motion | Respect `prefers-reduced-motion`; no auto-playing carousels; nothing flashes. |
| Images | Informative images have descriptive alt text; decorative images `alt=""`; no essential text inside images; the admin requires alt text before publishing. |
| Media | No auto-play audio/video; captions if video is added. |
| Zoom/reflow | Usable at 200% zoom and 320 px width without horizontal scroll. |
| Time-limited steps | Manage-link and counter-offer deadlines are stated in text and generous. |
| Help | A consistent way to reach the owner appears in the same place on every page (WCAG 2.2 *consistent help*). |

## 3. Process

1. **Design:** each page spec lists keyboard and screen-reader behaviour.
2. **Build:** prefer native elements and established accessible primitives (Radix/React Aria via shadcn/ui) over bespoke widgets; lint with `jsx-a11y`.
3. **Automated:** axe in component tests and Playwright runs on the request flow and key admin screens (finds only some issues).
4. **Manual before launch:** keyboard-only run of the request flow and the approve flow; VoiceOver (iOS/macOS), TalkBack (Android) and one desktop screen reader; 200% zoom; reduced motion; high-contrast mode.
5. **Gate:** zero critical a11y defects at launch (M-15); regressions block release.

## 4. Known risks

Photography-heavy hero text (contrast) · custom date/time picker (use proven primitives and test) · gallery lightbox focus handling · WhatsApp/ext links opening external apps without warning (label them).
