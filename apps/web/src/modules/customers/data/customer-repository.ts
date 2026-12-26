import type { DbClient } from '@/modules/platform';

export interface CustomerContact {
  readonly name: string;
  /** Lower-case; the column is case-insensitive (citext), so one address is one customer. */
  readonly email: string;
  /** E.164. */
  readonly phoneE164: string;
}

/**
 * One row per e-mail address. An existing customer takes the latest name and phone (the most recent submission
 * wins), and last-seen moves forward. The update always changes a column, so the INSERT ... ON CONFLICT DO
 * UPDATE that Prisma issues takes a row lock that is held until the caller's transaction ends: two
 * submissions for one address are therefore handled one after the other.
 */
export async function upsertCustomerContact(
  db: DbClient,
  contact: CustomerContact,
  at: Date,
): Promise<{ readonly id: string }> {
  return db.customer.upsert({
    where: { email: contact.email },
    create: {
      name: contact.name,
      email: contact.email,
      phoneE164: contact.phoneE164,
      firstSeenAt: at,
      lastSeenAt: at,
      createdAt: at,
      updatedAt: at,
    },
    update: { name: contact.name, phoneE164: contact.phoneE164, lastSeenAt: at, updatedAt: at },
    select: { id: true },
  });
}
