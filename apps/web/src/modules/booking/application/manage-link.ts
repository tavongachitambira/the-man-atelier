import type { PrismaClient } from '@repo/database';
import {
  findManageLink,
  recordLinkOpened,
  type ManageLinkRecord,
} from '../data/manage-link-repository';
import type { Estimate } from '../domain/estimate';
import type { AppointmentStatus } from '../domain/status';
import { looksLikeManageToken } from '../domain/token';
import { hashManageToken } from './manage-token';

// Use case: a guest opens their manage link (FR-BKG-008, SEC-004). The page for a link is a GET and shows
// nothing about any request; this use case runs behind the POST that the page offers, because opening a
// request for the first time changes state (it verifies the contact) and mail scanners prefetch links.

export interface ManagedAppointment {
  readonly publicRef: string;
  readonly status: AppointmentStatus;
  readonly submittedAtMs: number;
  /** The owner's reply deadline. */
  readonly replyByMs: number;
  readonly totalDurationMinutes: number;
  readonly estimate: Estimate;
  readonly services: ManageLinkRecord['services'];
  /** The preferred time first, then the alternates. */
  readonly preferredStartsMs: readonly number[];
}

export type ManagedAppointmentResult =
  | {
      readonly status: 'ok';
      readonly appointment: ManagedAppointment;
      /** True for the first open of this request: its contact is now verified. */
      readonly firstOpen: boolean;
    }
  /** One answer for a token that is malformed, unknown, expired or revoked: nothing to tell them apart (SEC-004). */
  | { readonly status: 'not-found' };

export interface ManageLinkDeps {
  readonly db: PrismaClient;
  readonly now: () => number;
}

const NOT_FOUND = { status: 'not-found' } as const;

/** Changes state: call it from a POST (a Server Action), never while rendering a GET. */
export async function getManagedAppointment(
  token: unknown,
  deps: ManageLinkDeps,
): Promise<ManagedAppointmentResult> {
  if (typeof token !== 'string' || !looksLikeManageToken(token)) return NOT_FOUND;
  const link = await findManageLink(deps.db, hashManageToken(token));
  const nowMs = deps.now();
  if (!link || link.revokedAtMs !== null || link.expiresAtMs <= nowMs) return NOT_FOUND;
  const firstOpen = await recordLinkOpened(deps.db, link, new Date(nowMs));
  return {
    status: 'ok',
    firstOpen,
    appointment: {
      publicRef: link.publicRef,
      status: link.status,
      submittedAtMs: link.submittedAtMs,
      replyByMs: link.replyByMs,
      totalDurationMinutes: link.totalDurationMinutes,
      estimate: { minPaise: link.estimateMinPaise, maxPaise: link.estimateMaxPaise },
      services: link.services,
      preferredStartsMs: link.preferredStartsMs,
    },
  };
}
