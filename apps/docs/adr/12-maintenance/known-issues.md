# Known Issues and Documentation Gaps

> **Purpose:** An honest list of what is incomplete, unverified, contradictory or risky in this documentation set, so nobody mistakes it for finished truth.
> **Status:** Living · 2026-12-07
> **Related:** [Research limits](../01-product/research/README.md) · [Open questions](../00-start-here/open-questions.md) · [Technical debt](technical-debt.md)

## 1. Evidence gaps

| ID | Gap | Impact | Next step |
|---|---|---|---|
| KI-01 | **No primary research** (no owner interview, customer research or analytics) | Every customer/business "problem" is externally evidenced, plausible or hypothesis | Owner interview; 10–15 customer conversations (Q-060, Q-054) |
| KI-02 | **Competitor evaluation is desk-based**; no first-hand mobile testing or screenshots of local stylist/salon sites | Site-pattern observations are secondary ([S35](../01-product/research/bibliography.md)) | Mobile screenshot audit of 6–8 local sites |
| KI-03 | Most price/effect claims are **vendor-reported**, mostly US/UK/AU | Not representative of India; fees change | Re-verify at decision time |
| KI-04 | **Not verified:** India internet/smartphone penetration; salon/hair-care market size; WhatsApp usage and Business pricing; GST rate on salon services; Cloudinary/Resend/hosting pricing and regions; SMS sender registration; Legal Metrology and cosmetics detail | Left as TBD rather than quoted from memory | Verify per ADR/R2 gate |
| KI-05 | Sources conflict on **Fresha's plan pricing** ([S03](../01-product/research/bibliography.md) vs [S04](../01-product/research/bibliography.md)–[S06](../01-product/research/bibliography.md)) and on the **DPDP notification day** (13 vs 14 Nov 2025) | Treated as unsettled | Check official pages |
| KI-06 | The E-Commerce Amendment Rules 2026 summary rests on **one secondary source** ([S27](../01-product/research/bibliography.md)) | Obligations for small sellers may differ | Read the Gazette notification; counsel |
| KI-07 | Standards and vendor docs (WCAG 2.2, OWASP, RFC 9457, Razorpay API, PostgreSQL, Prisma) were **named, not re-fetched** | Wording/versions may differ | Re-read at implementation |
| KI-08 | Individual DesignMotionHQ pattern pages were **not each fetched**; the supplied playbook represents them | Possible nuance lost | Review as needed |

## 2. Contradictions and tensions found in the brief (and how they were handled)

| ID | Tension | Handling |
|---|---|---|
| KI-09 | Brief says "do not invent the name" yet the repo/protocol use **"The Mane Atelier"**, and the repo is spelled `the-man-atelier` | Treated as a working name; Q-001 |
| KI-10 | Docs tree includes payment documents though payments are **not in the MVP** | Kept, marked R2/R3; no R1 payment code |
| KI-11 | Candidate tree has `apps/admin`, `packages/{ui,auth,config,api,types,utils}` but the brief says no packages without a clear responsibility | Package-justification test; most deferred or rejected ([ADR-0003](../05-architecture/adr/0003-monorepo-pnpm-turborepo.md)) |
| KI-12 | `tsconfig.base.json` and `packages/config` overlap | Root file only for now |
| KI-13 | "Auth.js or alternatives" — Auth.js is now in maintenance mode ([S36](../01-product/research/bibliography.md)) | ADR-0007 Needs evaluation |
| KI-14 | Brief lists accounts, deposits and payments for appointments but also owner approval — **order of operations undefined** | `AWAITING_DEPOSIT` state designed, owner-gated (Q-023) |
| KI-15 | Reviews/testimonials/before-after photos requested, but **consent** is required for client images | Consent gating built into requirements |
| KI-16 | The 20 Checks guide's legal notes are **UK/EU-specific** | Adapted to India with unverified items flagged ([legal](../08-security-and-compliance/legal-and-regulatory-considerations.md)) |
| KI-17 | **MIT licence + public repository** for a commercial business | Q-007; confidential data never committed |

## 3. Structural notes

- All 17 Mermaid diagrams were parsed with Mermaid's own parser (v11) with no errors; **visual rendering was not checked** — confirm they look right on GitHub.
- The documentation checker validates links, anchors, ID definitions/references and R1 traceability — **not factual accuracy**.
- R2 requirements are traced only where acceptance criteria and test cases already exist; the rest is completed at R2 start (shown as `—` in the matrix).
- `docs/` deviates from the supplied tree by adding `01-product/research/`, `risk-register.md`, `discovery-summary.md`; no supplied file was dropped.
- Size estimates in the roadmap are judgement (±50%).
