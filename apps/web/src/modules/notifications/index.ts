// Public API of the notifications module (architecture-design.md §1): the outbox and e-mail delivery. Other
// code imports from '@/modules/notifications' only, never from files inside it.
export { enqueueOutboxEvent } from './application/outbox';
export type { OutboxEventInput } from './application/outbox';
export { drainOutbox } from './application/drain';
export type { DrainResult, OutboxHandler } from './application/drain';
export type { EmailMessage, EmailTransport } from './application/email';
export { createMailpitTransport } from './data/mailpit-transport';
