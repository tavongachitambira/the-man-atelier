# Constraints and Assumptions

> **Purpose:** What is fixed (constraints) and what is believed but unconfirmed (assumptions), each with a plan to validate.
> **Status:** Draft v0.1 · 2026-12-07
> **Related:** [Open questions](../00-start-here/open-questions.md) · [Risk register](../01-product/risk-register.md) · [SRS](software-requirements-specification.md)

## 1. Constraints

| ID | Constraint | Source |
|---|---|---|
| C-001 | This phase is research, planning and documentation only; no application code, dependencies or database files. | Brief §12 |
| C-002 | The project is a monorepo from the start. | Brief §8 |
| C-003 | Customers submit requests; the owner approves or rejects. | Brief §1 |
| C-004 | One owner-stylist; no assumption of employees or multiple locations. | Brief §1 |
| C-005 | No invented business details; unknowns are `TBD` with a question. | Brief §1 |
| C-006 | Budget and developer capacity are unknown (Q-041, Q-060). | Open |
| C-007 | Indian regulatory clocks: 1 Jan 2027 (e-commerce amendments), 13 May 2027 (DPDP core duties). | [S18](../01-product/research/bibliography.md), [S27](../01-product/research/bibliography.md) |
| C-008 | The repository is public under the MIT licence (Q-007). | Repo inspection |
| C-009 | Preferred stack is a starting point to be evaluated, not a decision. | Brief §8 |

## 2. Assumptions

| ID | Assumption | Risk if false | Validate by |
|---|---|---|---|
| A-001 | India-based business: INR, IST, Indian law. | Wrong tax/legal/payment model | Q-002, Q-003 |
| A-002 | One stylist, one location, one chair, no concurrent clients. | Scheduling model changes | Q-012, Q-062 |
| A-003 | Most customers use phones. *(H)* | Desktop-first design misprioritised | Analytics after launch |
| A-004 | The owner mainly uses a smartphone for admin. *(H)* | Admin built for the wrong device | Q-042 |
| A-005 | Planning envelope: ≤ 200 appointments and ≤ 100 orders per month, 10× headroom. **Not data**; chosen to avoid over-engineering. | Architecture too small or too big | Owner interview |
| A-006 | English-only UI at launch. | Missed audience | Q-004 |
| A-007 | The owner supplies the photography and copy. | Launch blocked | Q-006 |
| A-008 | No legacy system; no customer list imported in R1. | Migration work | Q-054 |
| A-009 | Customers have email; email is the baseline channel. | Missed notifications | Q-050 |
| A-010 | The owner can decide within hours, not minutes. | Approval model under-delivers | Q-020 |
| A-011 | Prices are tax-inclusive; GST handled by the owner's CA. | Invoice/price errors | Q-035 |
| A-012 | Hosting near India is desirable for latency. *(not verified)* | Slower for local users | [ADR-0012](../05-architecture/adr/0012-hosting-and-environments.md) |
| A-013 | Razorpay is available to the owner. | Gateway change | Q-040 |
