import type { DbClient } from '@/modules/platform';
import { upsertCustomerContact, type CustomerContact } from '../data/customer-repository';

export type { CustomerContact } from '../data/customer-repository';

/**
 * Finds or creates the customer for an e-mail address and records the contact details just given. Call it
 * inside the transaction that stores the request: it also serialises concurrent submissions for the address.
 * Contact details are the guest's own claim until the manage link has been opened (BR-BKG-005).
 */
export async function recordCustomerContact(
  db: DbClient,
  contact: CustomerContact,
  atMs: number,
): Promise<{ readonly customerId: string }> {
  const { id } = await upsertCustomerContact(db, contact, new Date(atMs));
  return { customerId: id };
}
