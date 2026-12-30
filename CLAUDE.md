# CLAUDE.md — project rules for AI coding assistants

Loaded at the start of every session. Keep this file short; details live in `docs/`.

## What this project is
A platform for an **existing independent hairstyling business** (one owner-stylist; services + haircare products; local customers in India). Working name "The Mane Atelier" (repo `the-man-atelier`). Customers *request* appointments; the **owner approves or rejects**. Start at `docs/00-start-here/README.md`; summary in `docs/00-start-here/discovery-summary.md`.

## Current phase
**Implementation has started (2026-12-09), limited to the slice in progress** — see [build sequencing](docs/01-product/roadmap.md#21-build-sequencing-r1-implementation) and `HANDOFF.md`. **Slice 0 (walking skeleton) is done: its CI workflow is on `main` and passing (2026-12-25, KI-18). Slice 1 (services and availability) is built. Slice 2 (guest request, status link, acknowledgement email) is built, including the request form (2026-12-30); `HANDOFF.md` says where it stands.** Create only the apps/packages listed in `docs/10-development/repository-structure.md` (R1: `apps/web`, `packages/database`, `packages/validators`); write no payment code; do not add the `.claude/` folder yet; add a dependency only with a stated reason, as an exact version at least 7 days old (pnpm enforces the delay; see `docs/10-development/environment-setup.md` section 6). Every other rule in this file still applies.

## Non-negotiable rules
1. **Never invent business details** (name, prices, services, hours, policies, location, brands). Write `TBD (Q-nnn)` and add/point to a question in `docs/00-start-here/open-questions.md`. Only exception: configurable **DEV DEFAULTS** in seed/config, labelled "DEV DEFAULT, not a business fact" — never in public copy, docs or production config.
2. **Never fabricate** statistics, sources or citations. Cite `[Sxx]` from `docs/01-product/research/bibliography.md`; label guesses *Assumption* or *Hypothesis*; keep India and international evidence distinct.
3. **Decisions go in ADRs** (`docs/05-architecture/adr/`). Statuses: Accepted (the brief states it, or the developer signed it off — date in the ADR), Proposed, Needs evaluation. Do not silently decide.
4. **Update docs with behaviour**: change the one authoritative document, keep IDs (`FR-`, `AC-`, `TC-`, `ADR-`, `Q-`…) consistent, add a changelog line.
5. **Never commit secrets, personal data or business-confidential material.** The repo is public and MIT-licensed.
6. **Security by default:** authorize in the data layer (deny by default); every Server Action is a public endpoint (authenticate, authorize, validate, rate-limit); amounts computed server-side; webhooks verified and idempotent; no PII/tokens/secrets in logs. See `docs/08-security-and-compliance/security-overview.md`.
7. **Honest UI:** no false urgency, scarcity claims, pre-ticked extras, confirm-shaming, drip pricing (India's dark-pattern guidelines). Checklist: `docs/04-design/ui-ux-guidelines.md` §10.

## Commit and handoff protocol (from the owner)
- Work until a **stable logical unit** is done; do not commit every minor edit; commit at safe checkpoints.
- **Run relevant checks before committing** (docs: `node tooling/docs-check/check-docs.mjs`; code later: lint, types, tests, build).
- Before approaching a usage limit, commit and push completed work to the correct branch. If unfinished, commit safe progress and update `HANDOFF.md` (state, completed, remaining, files changed, known issues).
- **Never claim changes were pushed unless the push succeeded.**
- When done, report: commit hash, summary, test results, next recommended task.
- Do not stop mid-task just to make a commit; do not leave completed work uncommitted when a limit forces a stop.

## Website done-definition (adapted from "The 20 Checks"; see `docs/09-testing-and-quality/quality-gates.md`)
Before telling the owner a site is finished, check each item and list anything missing:
- **Findable:** unique title + description per page; Open Graph image/title/description; `robots.txt` and auto-updating `sitemap.xml`; alt text on meaningful images; analytics installed (cookieless preferred; consent if any tracker).
- **Trust:** full favicon set; branded 404; footer with business name, contact, address and grievance contact; privacy and terms pages linked; equal Accept/Reject if any consent banner; HTTPS everywhere.
- **Conversion:** one clear CTA above the fold; tested at phone, tablet, desktop widths; sticky CTA on mobile; loading states on buttons/forms; clear field-level errors; thank-you page with its own URL after every form.

## Conventions
IDs: `Q-` question, `A-`/`C-` assumption/constraint, `P-`/`B-`/`O-` problems/opportunities, `F-` feature, `FR-`/`NFR-`/`BR-` requirements, `US-`/`UC-`/`J-` stories/use cases/journeys, `PG-` page, `AC-`/`TC-` acceptance/test, `SEC-`, `RISK-`, `ADR-`, `S` source. Releases R0–R4 (R1 = MVP). Money = integer paise; time = UTC stored, IST shown.

## When unsure
Ask the user, or record a `Q-` item and proceed with the stated default. Prefer small, reviewable changes.
