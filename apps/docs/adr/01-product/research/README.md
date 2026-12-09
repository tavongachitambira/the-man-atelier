# Discovery Research — Method, Limits and Index

> **Purpose:** Explain how the research was done, how far it can be trusted, and what it did *not* establish.
> **Status:** Draft v0.1 · 2026-12-07
> **Related:** [Bibliography](bibliography.md) · [Open questions](../../00-start-here/open-questions.md)

## 1. Method

1. Reviewed the existing repository (an empty GitHub-initialised repo: MIT `LICENSE` and a one-line `README.md`; no code, docs or tooling to preserve).
2. Searched the web on 2026-12-07 for platform pricing models, India-specific tools and payments, Indian regulation, customer-behaviour studies and technology status. Sources were ranked: government/official > research institutes > law-firm and industry commentary > vendor blogs > listicles.
3. Separated **local (India)** evidence from **international** observations. International numbers are never used as an estimate of Indian behaviour; they are used only as design hints and are labelled as such.
4. Wrote findings only where a source was read. Everything else is tagged **Assumption**, **Hypothesis** or **TBD** and routed to the [open questions register](../../00-start-here/open-questions.md).

## 2. Evidence grades used in this folder

| Grade | Meaning |
|---|---|
| **A — Official/primary** | Government text or notice, official vendor price page, research institute's own page. |
| **B — Credible secondary** | Law-firm or professional commentary, reputable news citing a primary source. |
| **C — Vendor-reported** | Competitor or vendor blogs, aggregator listings. Good for *published prices*, weak for *claimed effects*. |
| **H — Hypothesis** | Domain reasoning; no source found. Needs owner or customer validation. |

## 3. Limitations (read before relying on any conclusion)

- **No primary research.** No owner interview, customer interview, survey or analytics was available. Every "customer problem" is therefore *externally evidenced*, *plausible*, or *hypothesis* — never "confirmed for this business".
- **Competitor evaluation is desk-based.** Site observations come from vendor documentation and curated listicles ([S35](bibliography.md)), not from first-hand mobile testing with screenshots. A hands-on audit is listed as a next step.
- **Most price and effect claims are vendor-reported**, mostly US/UK/AU. Fee schedules change; recheck before any commercial decision.
- **Legal material is orientation, not legal advice.** Several items rest on law-firm commentary ([S27](bibliography.md)); verify against primary texts with a qualified professional before launch.
- **Not verified in this pass** (deliberately left as TBD rather than quoted from memory): India-wide internet and smartphone penetration; size of the Indian salon/hair-care market; WhatsApp usage and Business Platform pricing; GST rate on salon services; Cloudinary / Resend / hosting pricing and regions; SMS sender-registration rules; Legal Metrology and cosmetics-labelling details beyond what [S27](bibliography.md) states.

## 4. Index

| Document | Question it answers |
|---|---|
| [Market landscape](market-landscape.md) | What is the Indian context (payments, regulation clock) and what do global platforms tell us? |
| [Competitor analysis](competitor-analysis.md) | What do existing platforms do well or badly, and where is the gap? |
| [Customer problems](customer-problems.md) | Which customer problems are real, how strong is the evidence, what do we build? |
| [Business problems](business-problems.md) | What does the owner struggle with, and which problems need software vs policy? |
| [Opportunity evaluation](opportunity-evaluation.md) | Which "beyond the brief" ideas earn a place, and when? |
| [Bibliography](bibliography.md) | Where does each claim come from? |
