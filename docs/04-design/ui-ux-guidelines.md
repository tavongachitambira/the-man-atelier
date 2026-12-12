# UI/UX Guidelines

> **Purpose:** Turn the supplied UI/UX playbook and pattern library into concrete rules for *this* product: the request flow, forms, feedback, overlays, motion, copy, and an honesty checklist.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Sources:** the supplied [*UI/UX Implementation Playbook*](ui-ux-implementation-playbook.md) ([S41](../01-product/research/bibliography.md)) and the [DesignMotionHQ library](https://designmotionhq.com/patterns) ([S40](../01-product/research/bibliography.md); index page reviewed, individual pattern pages represented via the playbook).
> **Related:** [Design principles](design-principles.md) · [Design system](design-system.md) · [Page specifications](page-specifications.md) · [Accessibility](accessibility-guidelines.md) · [Implementation playbook](ui-ux-implementation-playbook.md)

## 1. Screen specification template (write before coding any screen)

**User · Goal · Primary action · Secondary actions · Information needed at once · States (initial, loading, empty, partial, success, error, disabled, offline) · Constraints (device, input, assistive tech) · Failure recovery.** Start from the task, not from a gradient or an animation.

## 2. Hierarchy and actions

- One filled primary button per view; secondary = outline; tertiary = text; destructive = explicit danger treatment, spatially separate.
- Hierarchy through scale, weight, contrast, position and whitespace — not all at maximum.
- Group by proximity first; add borders only where grouping is otherwise unclear.
- Use native elements: `button` for actions, `a` for navigation, `label` + `input` for fields.

## 3. The request flow (highest-value UI)

| Rule | Detail |
|---|---|
| Stepper with 4 steps | **Service → Time → Details → Review**; progress visible; back preserves everything. Do not split a short form into more steps ([stepper pattern](https://designmotionhq.com/patterns/stepper-wizard)). |
| Honest availability | Label: "Available to request — confirmed after the stylist replies". No scarcity or social-pressure text. |
| Time selection on phones | Date strip or compact calendar + **time chips**; the picker may open as a **bottom sheet** so it is thumb-reachable ([bottom sheets](https://designmotionhq.com/patterns/bottom-sheets), [date pickers](https://designmotionhq.com/patterns/date-pickers)). |
| Price and terms before submit | Review step shows price type/range and factors, duration, cancellation policy, reply window. No drip pricing. |
| Optional means optional | Consultation and photo fields are labelled "Optional"; asking *why* we need them is one line of helper text. |
| Confirmation | Own URL (`/book/received`); states what happens next and by when; shows the manage link; the end of the journey is remembered ([peak–end](https://designmotionhq.com/patterns/peak-end-rule)): make it calm and clear. |
| Failure recovery | A stale slot never loses typed data; show nearby times; one error summary plus inline errors. |

## 4. Forms

- Persistent visible labels; placeholders are examples only.
- **Validation timing** ([pattern](https://designmotionhq.com/patterns/form-validation-timing)): validate on blur or step change, not while the user is still typing; re-validate fixed fields as they type; validate everything on submit; preserve values on error.
- Error text states *what is wrong and how to fix it*: "Enter a 10-digit mobile number, for example 98XXXXXXXX." Link messages with `aria-describedby`; set `aria-invalid`.
- Phone: accept paste and spaces, normalise to E.164 (+91); never block valid input with a rigid mask ([input masking](https://designmotionhq.com/patterns/input-masking)).
- Use correct `autocomplete`, `inputmode`, `type` attributes so phones offer the right keyboard and autofill.
- **File upload** ([pattern](https://designmotionhq.com/patterns/file-upload-ux)): show accepted types and size, a Browse button (drag-and-drop optional), progress, success, failure with retry, remove/replace. Do not claim "uploaded" until the server confirms.
- Never disable the submit button without saying why; prefer letting the user submit and validating.
- Passwords are not used for guests; owner sign-in uses passkey/TOTP; support paste into code fields ([OTP pattern](https://designmotionhq.com/patterns/otp-input)).

## 5. Loading, empty and error states

| Situation | Treatment |
|---|---|
| Submit/approve button | Immediate pressed state, spinner inside the button, button disabled to block double-submit ([loading system](https://designmotionhq.com/patterns/loading-states-system)) |
| Gallery/product grids | Skeletons matching final card geometry; never for near-instant actions |
| Availability lookup | Inline progress in the time area; keep the rest interactive |
| Upload | Progress bar per file |
| Anything > 400 ms | Visible feedback (Doherty threshold) |
| Empty (no pending requests, empty cart) | Explain why and what to do next; one action |
| Error | Say what failed, whether work was saved, what to do; retry where useful; no stack traces |
| Offline (admin) | Banner "You're offline — changes not saved"; never show "Saved" before persistence is confirmed |

## 6. Feedback surfaces and overlays

- **Inline** for field/local feedback; **toast** for brief non-blocking confirmations; **banner** for page-level issues (e.g. conflict); **dialog** only for decisions needing attention. Toasts are never the only place a critical error appears ([notification system](https://designmotionhq.com/patterns/notification-system), [toasts](https://designmotionhq.com/patterns/toast-notifications)).
- Choose the overlay by interruption level: popover (context) → bottom sheet (mobile choices) → dialog (decision) → full page (complex task) ([modal hierarchy](https://designmotionhq.com/patterns/modal-hierarchy)).
- Dialogs/sheets: accessible name, focus moves in and returns, Escape closes, background inert.
- Destructive actions: risk-based — cancelling an appointment shows consequences; erasure/refund require re-authentication ([destructive actions](https://designmotionhq.com/patterns/destructive-actions)). An *undo window* may be used for low-risk reversible actions; approval/rejection sends email, so any undo must delay dispatch (evaluate in implementation).

## 7. Navigation, search and filters

Mobile = bottom tabs (admin) or compact menu (public); desktop = header/sidebar ([navigation patterns](https://designmotionhq.com/patterns/navigation-patterns)). Portfolio filters use chips showing active filters with individual removal and clear-all ([filter chips](https://designmotionhq.com/patterns/filter-chips)). No site search in R1; add a complete search system (empty, no-results, error) only if content volume justifies it ([search system](https://designmotionhq.com/patterns/search-experience-system)).

## 8. Cards, imagery and motion

- Cards: whole-card link with one clear target; hover is an enhancement; every hover effect has a focus and touch equivalent ([card hover anatomy](https://designmotionhq.com/patterns/card-hover-anatomy)).
- Images: fixed aspect ratios to avoid layout shift; responsive sources; meaningful alt text.
- Motion durations (starting points from the playbook): hover colour 100–160 ms, press 80–140 ms, popover 140–220 ms, dialog 180–280 ms, drawer/sheet 220–360 ms. Animate `transform` and `opacity`; coordinate related elements; respect `prefers-reduced-motion`.
- Scroll-driven effects: sparing; nothing essential depends on them.
- No animation on every element at load; no motion that causes layout shift.

## 9. Content and microcopy

Plain, specific, kind. Verb + object on buttons ("Request this appointment"). Say what happens next. Avoid internal terms. Examples:

| Weak | Better |
|---|---|
| Submit | Send my request |
| Error | We couldn't send your request. Your details are saved — try again. |
| Pending | Waiting for the stylist's reply (usually within *[window TBD]*) |
| Are you sure? | Cancel this appointment? The time will be released for others. |

Status labels always pair text with an icon and colour.

## 10. Honesty (dark-pattern) checklist — design review gate

Based on the 13 patterns specified by India's CCPA guidelines ([S22](../01-product/research/bibliography.md), [S23](../01-product/research/bibliography.md)).

| Pattern | Our rule |
|---|---|
| False urgency | No countdowns, "N people viewing" or "only N left" unless true, verifiable and necessary |
| Basket sneaking | Nothing is added to a request or cart without an explicit action; no pre-ticked extras |
| Confirm shaming | Decline options are neutral ("No thanks") |
| Forced action | No forced account, newsletter or app install to proceed |
| Subscription trap | No subscriptions in scope; any future recurring plan must cancel as easily as it starts |
| Interface interference | Choices that matter (consent) show Accept and Reject with equal prominence |
| Bait and switch | Delivered price/service matches what was shown; changes at approval are shown plainly |
| Drip pricing | Total, deposit and shipping visible before commitment |
| Disguised advertisement | Promotional content is labelled |
| Nagging | Ask once, at a sensible moment; no repeated pop-ups |
| Trick question | Consent wording is plain; no double negatives |
| SaaS billing / Rogue malware | Not applicable |

## 11. Admin specifics

Mobile inbox = cards, not tables; sticky action bar on request detail; oldest-first with SLA state shown by text + icon; targets ≥ 44 px; bulk actions only where a selection model exists (R2 orders) with scope clearly stated ([bulk actions](https://designmotionhq.com/patterns/bulk-actions)); data tables on wide screens use semantic `table` markup, sort state, empty/loading/error states ([data table](https://designmotionhq.com/patterns/data-table)).

## 12. UX audit before release

Intent clear · hierarchy · tokens used · controls look interactive and respond · hover/focus/pressed/disabled/loading states · keyboard path · state completeness · forms · motion · responsive · accessibility · honesty checklist. Test: first-time user, slow network, failed request, invalid input, very long/short content, small phone, keyboard only, reduced motion, 200% zoom.
