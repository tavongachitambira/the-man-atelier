# Page Specifications

> **Purpose:** Per-page specification (user, goal, primary action, content, states, SEO, responsive notes) so design and build start from the task. Copy and imagery are `TBD`.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Information architecture](../03-users-and-experience/information-architecture.md) · [UI/UX guidelines](ui-ux-guidelines.md) · [Functional requirements](../02-requirements/functional-requirements.md)

Common to every public page: unique title/description, canonical, social image, skip link, landmarks, footer with business and grievance contact, sticky mobile CTA (except where noted), reduced-motion support. **States** lists those beyond the success state.

## Public site (R1)

| ID | Page | User · goal · primary action | Content blocks | States | SEO / notes |
|---|---|---|---|---|---|
| PG-01 | Home `/` | New visitor · decide to look closer · **Request appointment** | Hero with real photography and one line of value; featured work; service highlights; stylist intro; trust (consented testimonials); how requesting works + reply window; location/hours teaser | Loading images (aspect-ratio reserved) | LCP image prioritised; LocalBusiness data |
| PG-02 | Services `/services` | Client comparing · find the right service · open a service | Categories; cards with price type/range, duration, one-line suitability | Empty category (hidden), error | Indexable; category anchors |
| PG-03 | Service `/services/[slug]` | Client · understand and ask · **Request this** | What's included; who it suits / doesn't; price type + factors; duration; preparation; FAQs; related work | Service hidden/unavailable → friendly 404-like with alternatives | `Service` structured data; unique copy |
| PG-04 | Portfolio `/work` | Client · judge quality · open an item or request | Filter chips (style, hair type); responsive grid | Loading skeleton; no results → clear filters | Image alt text; lazy load below fold |
| PG-05 | Work item `/work/[slug]` | Client · see detail · **Request this look** | Images, description, linked service; before/after only if consented | Missing item → 404 | OG image = first image |
| PG-06 | About `/about` | Client · trust the person · request | Story, approach, credentials *(TBD)*, photo | — | — |
| PG-07 | Request `/book` | Guest · submit a request · **Send my request** | Stepper Service → Time → Details → Review; consultation (optional); upload (optional); policy + reply window; privacy notice link | Slot taken; validation errors; upload failure; rate-limited; email down (still saved) | `noindex` for deep steps; no sticky CTA here |
| PG-08 | Received `/book/received` | Guest · know what's next · open manage link | What happens next and when; summary; manage link; add-to-calendar not yet (only after approval) | Refresh-safe | Own URL for conversion counting; `noindex` |
| PG-09 | Manage `/manage/[token]` | Guest · see status, change or cancel | Status, details, allowed actions, policy, contact path | Invalid/expired token (generic); after cut-off; counter-offer accept/decline | `noindex`; no path in `Referer`; rate-limited |
| PG-10 | Contact `/contact` | Visitor · reach the stylist | Address, hours, map link, WhatsApp link, email, grievance contact | — | LocalBusiness NAP consistent with Google profile |
| PG-11 | FAQ `/faq` | Visitor · quick answers | Grouped accordion | — | Do not assume FAQ rich results |
| PG-12 | Policy `/policies/[slug]` | Visitor · read the rules | Body, version, effective date | — | Cancellation, privacy, terms; shipping/returns in R2 |
| PG-13 | Not found | Lost visitor · get back | Friendly message, home button, popular links | — | 404 status |
| PG-14 | Shop `/shop` (showcase) | Shopper · browse | Categories, product cards (no cart in R1) | Empty | Product structured data only when accurate |
| PG-15 | Product `/shop/[cat]/[slug]` | Shopper · judge fit | Images, hair-type tags, ingredients, usage, price (MRP rules), declarations, best-before (R2), "Ask the stylist" | Out of stock | R2 adds cart/reserve |

## Store and account (R2)

| ID | Page | Primary action | Notes |
|---|---|---|---|
| PG-16 | Cart `/cart` | **Checkout** | Line items, shipping estimate, total; nothing pre-added; no urgency widgets |
| PG-17 | Checkout `/checkout` | **Pay** | Guest by default; address; shipping/pickup; totals; policy summary; gateway handoff; failure/retry states |
| PG-18 | Order `/orders/[token]` | Track | Status timeline; invoice; return request |
| PG-19 | Account `/account` | Manage | History, saved details, data-rights requests |

## Admin (R1 unless stated) — `noindex`, authenticated

| ID | Page | Primary action | Notes |
|---|---|---|---|
| PG-A01 | Sign in | Authenticate with passkey/TOTP | Rate-limited; recovery path; no account-existence leaks |
| PG-A02 | Inbox | Open oldest pending | Cards on phone; filters by status; SLA state with text + icon |
| PG-A03 | Request detail | **Approve / Reject / Propose** | Sticky action bar; conflict panel; adjust duration/estimate; customer notes and photos |
| PG-A04 | Calendar | View/add block | Day/week; tap entry for detail |
| PG-A05 | Availability | Save hours and rules | Warns when a change affects approved appointments |
| PG-A06 | Services | Edit and publish | Live preview of public card |
| PG-A07 | Portfolio | Upload and publish | Alt text required; consent attach required for client images |
| PG-A08 | Customers | Open record | History, notes, consents, export/erase |
| PG-A09 | Settings | Save | Contact, reply window, policy text, notifications |
| PG-A10 | Audit log | Review | Read-only; filter by actor/date |
| PG-A11 | Products / Inventory / Orders (R2) | Manage | Batch and expiry; refund with re-authentication |
