import { describe, expect, it } from 'vitest';
import {
  APPOINTMENT_STATUSES,
  canTransition,
  isFinalStatus,
  isOpenRequest,
  nextStatuses,
  OPEN_REQUEST_STATUSES,
  type AppointmentStatus,
} from './status';

// Written from the state diagram in docs/02-requirements/business-rules.md section 1, arrow by arrow.
const DIAGRAM: readonly (readonly [AppointmentStatus, AppointmentStatus])[] = [
  ['REQUESTED', 'APPROVED'], // owner approves (overlap re-checked)
  ['REQUESTED', 'REJECTED'], // owner rejects
  ['REQUESTED', 'COUNTER_OFFERED'], // owner proposes alternatives
  ['COUNTER_OFFERED', 'APPROVED'], // customer accepts (re-checked)
  ['COUNTER_OFFERED', 'EXPIRED'], // no answer in time
  ['COUNTER_OFFERED', 'CANCELLED'], // customer declines
  ['REQUESTED', 'EXPIRED'], // no decision by the deadline
  ['REQUESTED', 'CANCELLED'], // customer withdraws
  ['APPROVED', 'CANCELLED'], // customer within policy, or owner
  ['APPROVED', 'RESCHEDULED'], // linked new request approved
  ['APPROVED', 'COMPLETED'], // owner, after the start
  ['APPROVED', 'NO_SHOW'], // owner, after the start plus a grace period
];

describe('appointment status machine', () => {
  it('lists the nine documented statuses', () => {
    expect([...APPOINTMENT_STATUSES]).toEqual([
      'REQUESTED',
      'COUNTER_OFFERED',
      'APPROVED',
      'REJECTED',
      'EXPIRED',
      'CANCELLED',
      'RESCHEDULED',
      'COMPLETED',
      'NO_SHOW',
    ]);
  });

  it('allows exactly the transitions in the diagram, out of all 81 pairs', () => {
    const allowed = new Set(DIAGRAM.map(([from, to]) => `${from}>${to}`));
    for (const from of APPOINTMENT_STATUSES) {
      for (const to of APPOINTMENT_STATUSES) {
        expect(canTransition(from, to), `${from} to ${to}`).toBe(allowed.has(`${from}>${to}`));
      }
    }
  });

  it('never moves a status to itself', () => {
    for (const status of APPOINTMENT_STATUSES) expect(canTransition(status, status)).toBe(false);
  });

  it('ends at REJECTED, EXPIRED, CANCELLED, RESCHEDULED, COMPLETED and NO_SHOW', () => {
    const final = APPOINTMENT_STATUSES.filter(isFinalStatus);
    expect(final).toEqual([
      'REJECTED',
      'EXPIRED',
      'CANCELLED',
      'RESCHEDULED',
      'COMPLETED',
      'NO_SHOW',
    ]);
    for (const status of final) expect(nextStatuses(status)).toEqual([]);
  });

  it('reaches every status from REQUESTED, the only starting point', () => {
    const seen = new Set<AppointmentStatus>(['REQUESTED']);
    const queue: AppointmentStatus[] = ['REQUESTED'];
    for (let status = queue.shift(); status; status = queue.shift()) {
      for (const next of nextStatuses(status)) {
        if (!seen.has(next)) {
          seen.add(next);
          queue.push(next);
        }
      }
    }
    expect([...seen].sort()).toEqual([...APPOINTMENT_STATUSES].sort());
  });

  it('counts REQUESTED and COUNTER_OFFERED, and only those, as open requests', () => {
    expect([...OPEN_REQUEST_STATUSES]).toEqual(['REQUESTED', 'COUNTER_OFFERED']);
    expect(APPOINTMENT_STATUSES.filter(isOpenRequest)).toEqual(['REQUESTED', 'COUNTER_OFFERED']);
  });
});
