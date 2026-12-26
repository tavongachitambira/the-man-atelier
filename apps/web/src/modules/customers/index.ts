// Public API of the customers module (architecture-design.md §1): customer records. Other code imports from
// '@/modules/customers' only, never from files inside it.
export { recordCustomerContact } from './application/contact';
export type { CustomerContact } from './application/contact';
