# ADR-0010: Notifications — transactional outbox, email, WhatsApp links; API later

- **Status:** Proposed (architecture) · **Needs evaluation** (email provider) · **Date:** 2026-12-07
- **Related:** [Notification integration](../../07-api-and-integrations/notification-integration.md) · [Backend architecture §3](../backend-architecture.md) · [microservices.io patterns](https://microservices.io/articles/index.html) [S44](../../01-product/research/bibliography.md)

## Context
Requests and approvals must never be lost because an email failed, and notifications must not be sent twice. The owner needs timely alerts; customers need clear status and reminders.

## Decision
1. **Transactional outbox:** side-effects are rows written in the same transaction as the change, delivered by a polling job with retries, de-duplication and visible failures.
2. **Channels:** **email** (R1) through an adapter; **WhatsApp click-to-chat links** for owner→customer conversation (R1, free, no API); **WhatsApp Business API** only in R3 if justified (needs provider, template approval, opt-in and per-message cost — **not verified**). **No SMS** planned (sender-registration overhead not verified).
3. **Content:** plain, honest, no marketing in transactional mail; plain-text alternative; calendar file on approval; consent-gated marketing separate.
4. **Deliverability:** SPF, DKIM, DMARC on the business domain; suppression handling from provider webhooks.
5. **Owner alerts:** email plus WhatsApp link; PWA push is an R3 enhancement.

## Alternatives considered
Send inline in the request path (couples user success to email uptime — rejected) · broker/queue service (extra infrastructure for tiny volume) · Postgres `LISTEN/NOTIFY` (not durable; polling is simpler and sufficient).

## Consequences
At-least-once delivery with idempotent handlers; small latency (≈ 1 minute) acceptable. Email provider to be chosen by cost, deliverability, DX and region (Resend is the starting candidate; Amazon SES, Postmark, Brevo, ZeptoMail are alternatives — **pricing not verified**).

## What could change this
Owner demand for WhatsApp as the primary channel (O-17) · volume growth.
