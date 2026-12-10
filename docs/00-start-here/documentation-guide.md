# Documentation Guide

> **Purpose:** The rules for reading, writing and changing these documents so they stay consistent and trustworthy.
> **Status:** Draft v0.1 · 2026-12-07
> **Related:** [README](README.md) · [Glossary](project-glossary.md) · [Open questions](open-questions.md)

## 1. Status labels

| Label | Meaning |
|---|---|
| **Fact** | Stated by the owner/brief, or backed by a cited source (`[Sxx]` in the [bibliography](../01-product/research/bibliography.md)). |
| **Assumption** (`A-`) | Believed true, not confirmed. Listed in [constraints and assumptions](../02-requirements/constraints-and-assumptions.md) with a validation plan. |
| **Hypothesis** (`H`) | A reasoned guess about customers or the market; needs research. |
| **TBD** (`Q-`) | Unknown. Listed in [open questions](open-questions.md). Never replaced by an invented value. |
| **Proposed** | A recommendation awaiting sign-off. |
| **Accepted** | Decided by the owner/developer. Only items stated in the original brief are marked Accepted so far. |

## 2. Identifiers

| Prefix | Meaning | Home |
|---|---|---|
| `Q-` / `A-` / `C-` | Question / assumption / constraint | open-questions, constraints-and-assumptions |
| `P-` / `B-` / `O-` | Customer problem / business problem / opportunity | research folder |
| `F-AAA-nn` | Feature (area AAA) | [feature list](../01-product/feature-list.md) |
| `FR-` / `NFR-` / `BR-` | Functional / non-functional requirement / business rule | 02-requirements |
| `US-` / `UC-` / `J-` | User story / use case / journey | 03-users-and-experience |
| `PG-` | Page specification | 04-design |
| `TC-` | Test case | 09-testing-and-quality |
| `SEC-` | Security requirement | 08-security-and-compliance |
| `ADR-nnnn` | Architecture decision | 05-architecture/adr |
| `RISK-` | Risk | 01-product/risk-register |
| `S` + number | Source | bibliography |

Releases: **R0** foundation · **R1** MVP (brand site + approval-based booking + owner essentials) · **R2** commerce · **R3** engagement · **R4** advanced/expansion. See [roadmap](../01-product/roadmap.md). Priorities use **MoSCoW** (Must/Should/Could/Won't-for-now).

## 3. Writing rules

1. One home per fact. Link instead of copying.
2. Never invent business details (name, prices, services, hours, policies). Write `TBD (Q-nnn)`.
3. Quantitative claims need a source ID, the source's date and geography, and a stated limitation. International figures are labelled as such.
4. Requirements are testable and traceable: FR → US/UC → AC → TC.
5. Use Mermaid for diagrams. Keep them small enough to read on a phone.
6. Legal and tax statements are orientation, not advice, and name the primary text to verify.

## 4. Change process

Edit the one authoritative document, update `Last updated`, add a line to [changelog](../12-maintenance/changelog.md), and fix cross-references. Decisions go in an ADR; do not bury them in prose. At the end of a work session update [`HANDOFF.md`](../../HANDOFF.md).

## 5. Done-definition for a document

Purpose stated · status and date present · unknowns point to `Q-` · claims cited or labelled · cross-references resolve · no empty sections.
