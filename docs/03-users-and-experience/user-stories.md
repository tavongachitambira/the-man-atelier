# User Stories

> **Purpose:** Stories that express value for each user, linked to requirements. Acceptance criteria are in [acceptance-criteria.md](../02-requirements/acceptance-criteria.md).
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Functional requirements](../02-requirements/functional-requirements.md) · [Feature list](../01-product/feature-list.md) · [Use cases](use-cases.md)

**P** = MoSCoW. Stories are written for R1 unless marked.

## Discover and trust

| ID | Story | P | FR / AC |
|---|---|---|---|
| US-PUB-001 | As a **first-time client**, I want to see real examples of the stylist's work so that I can judge whether to trust the stylist. | M | FR-PUB-004 |
| US-PUB-002 | As a **first-time client**, I want to see each service's price range, what affects it and how long it takes so that I am not surprised. | M | FR-PUB-002, FR-PUB-003 |
| US-PUB-003 | As a **visitor**, I want to find hours, location and how to reach the stylist so that I can plan. | M | FR-PUB-006 |
| US-PUB-004 | As a **visitor**, I want clear cancellation and privacy policies so that I know the rules before I ask. | M | FR-PUB-007 |
| US-PUB-005 | As a **visitor on a phone**, I want the main action visible immediately so that I do not hunt for how to book. | M | FR-PUB-001 |
| US-PUB-006 | As a **client**, I want to see before/after results only where the client agreed so that the gallery is trustworthy. | S | FR-PUB-005, AC-PUB-03 |
| US-PUB-007 | As a **visitor finding the site by search or a shared link**, I want each page to have a clear title, description and preview, and a helpful page if the link is wrong, so that I can recognise and trust it. | M | FR-PUB-008, FR-PUB-009, FR-PUB-010 |
| US-PUB-008 | As a **shopper (R1 showcase)**, I want to see the stylist's products and what they contain so that I can ask about them. | S | FR-PUB-011 |
| US-PUB-009 | As a **first-time client**, I want to read about the stylist so that I know who I am trusting. | M | FR-PUB-012 |

## Request and manage

| ID | Story | P | FR / AC |
|---|---|---|---|
| US-BKG-001 | As a **guest**, I want to request an appointment without making an account so that it takes minutes. | M | FR-BKG-001, AC-BKG-01 |
| US-BKG-002 | As a **guest**, I want to see which times are likely free, labelled as not yet confirmed, so that I pick sensibly. | M | FR-BKG-002, AC-BKG-02 |
| US-BKG-003 | As a **guest**, I want to tell the stylist about my hair and goals, and optionally share photos, so that the quote and time are right. | M/S | FR-BKG-004, FR-BKG-005 |
| US-BKG-004 | As a **guest**, I want to know how long a reply will take and be told if no reply comes so that I am not left waiting. | M | FR-BKG-003, FR-BKG-011, AC-BKG-06 |
| US-BKG-005 | As a **guest**, I want a link to see my request's status and change or cancel it so that I stay in control. | M | FR-BKG-008, FR-BKG-009, FR-BKG-010, AC-BKG-07, AC-BKG-08, AC-BKG-09 |
| US-BKG-006 | As a **guest**, I want alternative times offered when mine is unavailable so that I do not have to start again. | S | FR-BKG-012, AC-BKG-10 |
| US-BKG-007 | As a **client**, I want a calendar file and a reminder so that I do not forget. | S | FR-BKG-013, FR-NTF-003 |
| US-BKG-008 | As a **guest**, I want an immediate acknowledgement that my request arrived so that I know it worked. | M | FR-BKG-006 |
| US-BKG-009 | As a **client**, I want all times shown in my local time zone (IST) so that nothing is misread. | M | FR-BKG-014 |

## Owner

| ID | Story | P | FR / AC |
|---|---|---|---|
| US-ADM-001 | As the **owner**, I want to sign in securely on my phone so that only I can run the business. | M | FR-ADM-001, AC-ADM-06 |
| US-ADM-002 | As the **owner**, I want to see pending requests oldest first and decide in one or two taps so that I can answer between clients. | M | FR-ADM-002, FR-ADM-003, AC-ADM-01, AC-ADM-07 |
| US-ADM-003 | As the **owner**, I want the system to stop me double-booking, even if two requests overlap, so that my calendar can be trusted. | M | FR-ADM-003, FR-ADM-005, AC-ADM-02, AC-ADM-03 |
| US-ADM-004 | As the **owner**, I want to adjust the duration or estimate when I approve so that the booking reflects the actual hair. | M | FR-ADM-003, AC-ADM-04 |
| US-ADM-005 | As the **owner**, I want to reject politely with a reason or propose other times so that good prospects are not lost. | M/S | FR-ADM-004, AC-ADM-05 |
| US-ADM-006 | As the **owner**, I want to set my hours, time off and notice rules so that clients can only ask for sensible times. | M | FR-ADM-007 |
| US-ADM-007 | As the **owner**, I want to edit services and prices once and have the site, form and emails update so that information stays consistent. | M | FR-ADM-008 |
| US-ADM-008 | As the **owner**, I want to upload portfolio photos with alt text and mark consent so that I publish safely. | M | FR-ADM-009 |
| US-ADM-009 | As the **owner**, I want a customer's history and my private notes so that I can serve returning clients well. | S | FR-ADM-010 |
| US-ADM-010 | As the **owner**, I want to mark visits completed or no-show so that I can see what is happening. | M | FR-ADM-011, AC-ADM-08 |
| US-ADM-011 | As the **owner**, I want an alert when a request arrives or is about to expire so that I do not miss it. | M | FR-NTF-002, AC-NTF-02 |
| US-ADM-012 | As the **owner**, I want to fulfil a client's request to see or delete their data so that I comply with the law. | M | FR-LEG-003, AC-LEG-02 |
| US-ADM-013 | As the **owner**, I want a record of what I changed and when so that I can resolve disputes. | M | FR-ADM-014 |
| US-ADM-014 | As the **owner**, I want spam and bots blocked so that real requests are not buried. | M | FR-BKG-007 |
| US-ADM-015 | As the **owner**, I want to block time for leave and holidays and see my day and week at a glance so that I can plan. | M/S | FR-ADM-006, FR-ADM-013 |
| US-ADM-016 | As the **owner**, I want to set my contact details, reply window and policies so that the site tells the truth. | M | FR-ADM-012 |
| US-ADM-017 | As the **owner**, I want the whole admin to work on my phone so that I can run the day from it. | M | FR-ADM-015 |
| US-NTF-001 | As a **client**, I want clear, reliable emails for every decision and no marketing mixed in so that I can trust them. | M | FR-NTF-001, FR-NTF-004, FR-NTF-005 |

## Legal and platform

| ID | Story | P | FR / AC |
|---|---|---|---|
| US-LEG-001 | As a **guest**, I want to know what happens to my data before I submit so that I can decide. | M | FR-LEG-001, AC-LEG-01 |
| US-LEG-002 | As a **guest**, I want marketing messages to be opt-in so that I only receive what I choose. | M | FR-LEG-002 |
| US-LEG-003 | As a **visitor**, I want to know who runs the business and how to complain so that I can trust it. | M | FR-LEG-004, FR-LEG-005 |
| US-PLT-001 | As a **user with assistive technology**, I want to complete a request by keyboard and screen reader so that I am not excluded. | M | FR-PLT-001, AC-PLT-01 |
| US-PLT-002 | As the **owner**, I want to be alerted if the site breaks and to know my data is backed up so that I am not caught out. | M | FR-PLT-002, FR-PLT-003 |
| US-PLT-003 | As the **owner**, I want the site text ready for translation so that adding a language later is cheap. | S | FR-PLT-004 |
| US-PLT-004 | As the **owner**, I want to see how many people visit and request so that I learn what works, without tracking individuals. | M | FR-PLT-005 |

## Commerce and accounts (R2)

| ID | Story | P | FR / AC |
|---|---|---|---|
| US-COM-001 | As a **shopper**, I want to buy without an account so that checkout is quick. | M | FR-COM-002 |
| US-COM-002 | As a **shopper**, I want to see the full price including delivery before paying so that there are no surprises. | M | FR-COM-001, AC-COM-01 |
| US-COM-003 | As a **shopper**, I want to reserve a product for my next appointment so that I can try it without shipping. | S | FR-CAT-003 |
| US-COM-004 | As a **shopper**, I want to know delivery, return and refund rules before I pay so that I can buy with confidence. | M | FR-COM-009 |
| US-COM-005 | As the **owner**, I want stock updated automatically and to never oversell so that I do not disappoint customers. | M | FR-COM-006, AC-COM-05 |
| US-COM-006 | As the **owner**, I want orders marked paid only when payment is truly confirmed so that I do not ship unpaid goods. | M | FR-COM-004, AC-COM-03, AC-COM-04 |
| US-ACC-001 | As a **returning customer**, I want to see my appointments and orders in one place so that I can rebook easily. | S | FR-ACC-001 |
