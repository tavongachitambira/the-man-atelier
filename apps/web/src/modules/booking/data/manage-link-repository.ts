import type { DbClient } from '@/modules/platform';
import type { AppointmentStatus } from '../domain/status';

export interface ManageLinkRecord {
  readonly tokenId: string;
  readonly expiresAtMs: number;
  readonly revokedAtMs: number | null;
  readonly appointmentId: string;
  readonly publicRef: string;
  readonly status: AppointmentStatus;
  readonly submittedAtMs: number;
  readonly replyByMs: number;
  readonly totalDurationMinutes: number;
  readonly estimateMinPaise: number | null;
  readonly estimateMaxPaise: number | null;
  readonly services: readonly {
    readonly name: string;
    readonly priceType: 'FIXED' | 'FROM' | 'RANGE' | 'CONSULTATION';
    readonly priceMinPaise: number | null;
    readonly priceMaxPaise: number | null;
    readonly durationMinutes: number;
  }[];
  /** In order of preference. */
  readonly preferredStartsMs: readonly number[];
}

/** The token row for a hash, with the request it opens. Revoked and expired rows are returned: the caller decides. */
export async function findManageLink(
  db: DbClient,
  tokenHash: string,
): Promise<ManageLinkRecord | null> {
  const row = await db.manageToken.findUnique({
    where: { tokenHash },
    select: {
      id: true,
      expiresAt: true,
      revokedAt: true,
      appointment: {
        select: {
          id: true,
          publicRef: true,
          status: true,
          createdAt: true,
          replyBy: true,
          totalDurationMinutes: true,
          estimateMinPaise: true,
          estimateMaxPaise: true,
          services: {
            select: {
              name: true,
              priceType: true,
              priceMinPaise: true,
              priceMaxPaise: true,
              durationMinutes: true,
            },
            orderBy: { position: 'asc' },
          },
          preferences: { select: { startAt: true }, orderBy: { rank: 'asc' } },
        },
      },
    },
  });
  if (!row) return null;
  const { appointment } = row;
  return {
    tokenId: row.id,
    expiresAtMs: row.expiresAt.getTime(),
    revokedAtMs: row.revokedAt?.getTime() ?? null,
    appointmentId: appointment.id,
    publicRef: appointment.publicRef,
    status: appointment.status,
    submittedAtMs: appointment.createdAt.getTime(),
    replyByMs: appointment.replyBy.getTime(),
    totalDurationMinutes: appointment.totalDurationMinutes,
    estimateMinPaise: appointment.estimateMinPaise,
    estimateMaxPaise: appointment.estimateMaxPaise,
    services: appointment.services,
    preferredStartsMs: appointment.preferences.map((preference) => preference.startAt.getTime()),
  };
}

/**
 * Records that the link was opened. The first open of a request verifies the contact (BR-BKG-005); the
 * conditional update makes that happen once however many tabs open at the same moment. Returns true if this
 * call was the one that verified it.
 */
export async function recordLinkOpened(
  db: DbClient,
  link: { readonly tokenId: string; readonly appointmentId: string },
  at: Date,
): Promise<boolean> {
  const verified = await db.appointment.updateMany({
    where: { id: link.appointmentId, contactVerifiedAt: null },
    data: { contactVerifiedAt: at, updatedAt: at },
  });
  await db.manageToken.update({
    where: { id: link.tokenId },
    data: { lastUsedAt: at, updatedAt: at },
  });
  return verified.count === 1;
}
