// Public API of the notifications module (architecture-design.md §1): the outbox. Other code imports from
// '@/modules/notifications' only, never from files inside it.
export { enqueueOutboxEvent } from './application/outbox';
export type { OutboxEventInput } from './application/outbox';
