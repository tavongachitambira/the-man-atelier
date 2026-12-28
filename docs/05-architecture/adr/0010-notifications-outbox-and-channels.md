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

## Implementation notes (Slice 2, part 1, 2026-12-25)

- **Table:** `outbox_event` (migration `20261225100000_appointment_request`): `type`, `aggregate_id`, `payload` (a JSON object, by CHECK), `status` (`PENDING`, `PROCESSING`, `DONE`, `FAILED`), `attempts`, `next_attempt_at`, `locked_at`, `dedupe_key` (unique). The poller reads `(status, next_attempt_at)`, which is indexed. Enqueueing is `INSERT ... ON CONFLICT (dedupe_key) DO NOTHING`, so repeating the same effect is a no-op (tested). The `notification` table (per-recipient delivery records) arrives with the sender.
- **The payload carries identifiers only, and the manage token is minted when the message is sent.** The schema keeps only a token's hash, and an outbox row can be read for as long as it lives, so the raw token must not be in it, nor the guest's name, address or phone. The acknowledgement handler therefore reads the appointment and customer when it runs, mints a manage token (storing its hash) and puts the raw link only in the outgoing message. A retry mints another token; all of a request's tokens expire and are revoked together. The browser's confirmation page uses its own token, minted by the Server Action. Planned: event type `appointment.request.acknowledge`, `dedupe_key` `ack:<appointment id>`. Not built yet: the handler, the transport (Mailpit locally; the provider is still undecided) and the poller.
- **In use (Slice 2, part 2):** `enqueueOutboxEvent(db, event, atMs)` in the `notifications` module wraps the idempotent insert and takes a transaction client. `submitAppointmentRequest` calls it in the transaction that stores the request, with type `appointment.request.acknowledge`, payload `{ appointmentId }` and `dedupe_key` `ack:<appointment id>`. A repeated submission finds the first request and queues nothing. A repeat does mint another manage token for the browser's confirmation page (and only while the request is waiting); these tokens expire and are revoked together with the rest.
- **Sender built (Slice 2, part 4a, 2026-12-28).** The `outbox-drain` job (`/api/jobs/outbox`, `CRON_SECRET`) claims due rows with `FOR UPDATE SKIP LOCKED`, retries after 1, 2, 4, 8, 16, 32 and 60 minutes, leaves a row `FAILED` after the eighth attempt and retakes claims older than 10 minutes; a job whose claim was retaken cannot overwrite the result. The acknowledgement is composed when sent and carries none of the guest's own text, not even the name, because anyone can submit anyone's address. **Transport:** an `EmailTransport` port with one adapter, Mailpit's HTTP send API, for local development only. An SMTP adapter with nodemailer was not added: on 2026-12-27 every release at least 7 days old was inside the range of a high-severity advisory, and the fixed releases were a day old (revisit from 2027-01-03, or use the chosen provider's HTTP API, which needs no library). The `notification` table arrives with the admin view that will read it.
