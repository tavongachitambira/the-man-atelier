# Traceability Matrix

> **Purpose:** Show, for every functional requirement, the feature it implements, the stories that motivate it, the acceptance criteria that define it and the test cases that verify it.
> **Status:** Generated snapshot · regenerate with `node tooling/docs-check/check-docs.mjs --matrix > docs/02-requirements/traceability-matrix.md`
> **Related:** [Functional requirements](functional-requirements.md) · [Acceptance criteria](acceptance-criteria.md) · [Test cases](../09-testing-and-quality/test-cases.md) · [Quality gates](../09-testing-and-quality/quality-gates.md)

Coverage rule (gate **G-TRACE**): every **R1** requirement has at least one acceptance criterion and one test case (directly or through its criterion); every **R1 Must** requirement also has a user story. R2 rows are shown as they stand and are completed at R2 start (`—` means not yet specified).

| FR | Feature | P | Rel | Stories | Acceptance criteria | Test cases |
|---|---|---|---|---|---|---|
| FR-PUB-001 | F-PUB-01 | M | R1 | US-PUB-005 | AC-PUB-04 | TC-PUB-007 |
| FR-PUB-002 | F-PUB-03 | M | R1 | US-PUB-002 | AC-PUB-05 | TC-PUB-010 |
| FR-PUB-003 | F-PUB-04 | M | R1 | US-PUB-002 | AC-PUB-05 | TC-PUB-010 |
| FR-PUB-004 | F-PUB-05 | M | R1 | US-PUB-001 | AC-PUB-06 | TC-PUB-009, TC-PUB-011 |
| FR-PUB-005 | F-PUB-06 | S | R1 | US-PUB-006 | AC-PUB-03 | TC-PUB-005 |
| FR-PUB-006 | F-PUB-07 | M | R1 | US-PUB-003 | AC-PUB-07 | TC-PUB-012 |
| FR-PUB-007 | F-PUB-08, F-PUB-09, F-LEG-05 | M | R1 | US-PUB-004 | AC-PUB-07 | TC-PUB-012 |
| FR-PUB-008 | F-SEO-01 | M | R1 | US-PUB-007 | AC-PUB-01 | TC-PUB-001, TC-PUB-002, TC-PUB-003, TC-PUB-006 |
| FR-PUB-009 | F-SEO-01 | M | R1 | US-PUB-007 | AC-PUB-01 | TC-PUB-001, TC-PUB-002, TC-PUB-003 |
| FR-PUB-010 | F-SEO-01 | M | R1 | US-PUB-007 | AC-PUB-02 | TC-PUB-004 |
| FR-PUB-011 | F-CAT-01 | S | R1 | US-PUB-008 | AC-PUB-08 | TC-PUB-013 |
| FR-PUB-012 | F-PUB-02 | M | R1 | US-PUB-009 | AC-PUB-09 | TC-PUB-014 |
| FR-BKG-001 | F-BKG-01 | M | R1 | US-BKG-001 | AC-BKG-01 | TC-BKG-001, TC-BKG-016 |
| FR-BKG-002 | F-BKG-02 | M | R1 | US-BKG-002 | AC-BKG-02 | TC-BKG-002, TC-BKG-003 |
| FR-BKG-003 | F-BKG-01 | M | R1 | US-BKG-004 | AC-BKG-01 | TC-BKG-001, TC-BKG-016 |
| FR-BKG-004 | F-BKG-03 | M | R1 | US-BKG-003 | AC-BKG-03 | TC-BKG-004 |
| FR-BKG-005 | F-BKG-04 | S | R1 | US-BKG-003 | AC-BKG-11 | TC-BKG-017 |
| FR-BKG-006 | F-BKG-01, F-BKG-05 | M | R1 | US-BKG-008 | AC-BKG-01 | TC-BKG-001, TC-BKG-016 |
| FR-BKG-007 | F-PLT-06 | M | R1 | US-ADM-014 | AC-BKG-04, AC-BKG-05 | TC-BKG-005, TC-BKG-006 |
| FR-BKG-008 | F-BKG-05 | M | R1 | US-BKG-005 | AC-BKG-07 | TC-BKG-008 |
| FR-BKG-009 | F-BKG-07 | M | R1 | US-BKG-005 | AC-BKG-08 | TC-BKG-009 |
| FR-BKG-010 | F-BKG-06 | M | R1 | US-BKG-005 | AC-BKG-09 | TC-BKG-010 |
| FR-BKG-011 | F-BKG-09 | M | R1 | US-BKG-004 | AC-BKG-06 | TC-BKG-007 |
| FR-BKG-012 | F-BKG-08 | S | R1 | US-BKG-006 | AC-BKG-10 | TC-BKG-011 |
| FR-BKG-013 | F-BKG-10 | S | R1 | US-BKG-007 | AC-ADM-01 | TC-ADM-001, TC-NTF-003 |
| FR-BKG-014 | — | M | R1 | US-BKG-009 | AC-BKG-12 | TC-BKG-014 |
| FR-ADM-001 | F-ADM-01 | M | R1 | US-ADM-001 | AC-ADM-06 | TC-ADM-004 |
| FR-ADM-002 | F-ADM-02 | M | R1 | US-ADM-002 | AC-ADM-09 | TC-ADM-012 |
| FR-ADM-003 | F-ADM-02 | M | R1 | US-ADM-002, US-ADM-003, US-ADM-004 | AC-ADM-01, AC-ADM-02, AC-ADM-03, AC-ADM-04 | TC-ADM-001, TC-ADM-002, TC-ADM-003, TC-ADM-005 |
| FR-ADM-004 | F-ADM-02, F-BKG-08 | M | R1 | US-ADM-005 | AC-ADM-05 | TC-ADM-006 |
| FR-ADM-005 | F-ADM-02 | M | R1 | US-ADM-003 | AC-ADM-02 | TC-ADM-002 |
| FR-ADM-006 | F-ADM-03 | M | R1 | US-ADM-015 | AC-ADM-10 | TC-ADM-009 |
| FR-ADM-007 | F-ADM-04 | M | R1 | US-ADM-006 | AC-ADM-11 | TC-ADM-013 |
| FR-ADM-008 | F-ADM-05 | M | R1 | US-ADM-007 | AC-ADM-12 | TC-ADM-014 |
| FR-ADM-009 | F-ADM-06 | M | R1 | US-ADM-008 | AC-ADM-12 | TC-ADM-014 |
| FR-ADM-010 | F-ADM-07, F-LEG-02 | M | R1 | US-ADM-009 | AC-LEG-02 | TC-LEG-002 |
| FR-ADM-011 | F-ADM-08 | M | R1 | US-ADM-010 | AC-ADM-08 | TC-ADM-008 |
| FR-ADM-012 | F-ADM-09 | M | R1 | US-ADM-016 | AC-ADM-12 | TC-ADM-014 |
| FR-ADM-013 | F-ADM-13 | S | R1 | US-ADM-015 | AC-ADM-13 | TC-ADM-015 |
| FR-ADM-014 | F-ADM-14 | M | R1 | US-ADM-013 | AC-ADM-01 | TC-ADM-001 |
| FR-ADM-015 | F-ADM-02 | M | R1 | US-ADM-017 | AC-ADM-07 | TC-ADM-007 |
| FR-NTF-001 | F-NTF-01 | M | R1 | US-NTF-001 | AC-ADM-01 | TC-ADM-001, TC-NTF-003 |
| FR-NTF-002 | F-NTF-02 | M | R1 | US-ADM-011 | AC-NTF-02 | TC-NTF-002 |
| FR-NTF-003 | F-NTF-03 | S | R1 | US-BKG-007 | AC-NTF-03 | TC-NTF-005 |
| FR-NTF-004 | F-NTF-01 | M | R1 | US-NTF-001 | AC-NTF-01 | TC-NTF-001 |
| FR-NTF-005 | F-LEG-01 | M | R1 | US-NTF-001 | AC-NTF-03 | TC-NTF-005 |
| FR-LEG-001 | F-LEG-01 | M | R1 | US-LEG-001 | AC-LEG-01 | TC-LEG-001 |
| FR-LEG-002 | F-LEG-01 | M | R1 | US-LEG-002 | AC-LEG-01 | TC-LEG-001 |
| FR-LEG-003 | F-LEG-02 | M | R1 | US-ADM-012 | AC-LEG-02 | TC-LEG-002 |
| FR-LEG-004 | F-LEG-03 | M | R1 | US-LEG-003 | AC-LEG-03 | TC-LEG-003 |
| FR-LEG-005 | F-LEG-04 | M | R1 | US-LEG-003 | AC-LEG-04 | TC-LEG-004 |
| FR-PLT-001 | F-PLT-04 | M | R1 | US-PLT-001 | AC-PLT-01 | TC-PLT-001, TC-PUB-009 |
| FR-PLT-002 | F-PLT-02 | M | R1 | US-PLT-002 | AC-PLT-02 | TC-PLT-003, TC-PLT-004 |
| FR-PLT-003 | F-PLT-03 | M | R1 | US-PLT-002 | AC-PLT-02 | TC-PLT-003, TC-PLT-004 |
| FR-PLT-004 | F-PLT-05 | S | R1 | US-PLT-003 | AC-PLT-03 | TC-PLT-005 |
| FR-PLT-005 | F-PLT-01 | M | R1 | US-PLT-004 | AC-PLT-04 | TC-PLT-006 |
| FR-CAT-001 | F-CAT-01 | M | R2 | — | — | — |
| FR-CAT-002 | F-ADM-11 | M | R2 | — | — | — |
| FR-CAT-003 | F-CAT-02 | S | R2 | US-COM-003 | — | — |
| FR-COM-001 | F-COM-01 | M | R2 | US-COM-002 | AC-COM-01 | TC-COM-001 |
| FR-COM-002 | F-COM-02 | M | R2 | US-COM-001 | — | — |
| FR-COM-003 | F-COM-03 | M | R2 | — | AC-COM-02 | TC-COM-002 |
| FR-COM-004 | F-COM-03 | M | R2 | US-COM-006 | AC-COM-03, AC-COM-04 | TC-COM-003, TC-COM-004 |
| FR-COM-005 | F-COM-03 | M | R2 | — | AC-COM-03 | TC-COM-003 |
| FR-COM-006 | F-COM-07 | M | R2 | US-COM-005 | AC-COM-05, AC-COM-06 | TC-COM-005, TC-COM-006 |
| FR-COM-007 | F-COM-05 | M | R2 | — | — | — |
| FR-COM-008 | F-COM-05 | M | R2 | — | — | — |
| FR-COM-009 | F-COM-06 | M | R2 | US-COM-004 | AC-COM-07 | TC-COM-007 |
| FR-ACC-001 | F-ACC-01, F-ACC-02 | S | R2 | US-ACC-001 | — | — |
| FR-ACC-002 | F-LEG-02 | M | R2 | — | — | — |
