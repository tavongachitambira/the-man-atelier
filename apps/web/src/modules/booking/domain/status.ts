// The appointment lifecycle (docs/02-requirements/business-rules.md section 1). A request and an appointment
// are one record at different statuses (data-model.md). R3 may add AWAITING_DEPOSIT between REQUESTED and
// APPROVED if deposits are adopted (Q-023); that is a new state, not a change to these.

export const APPOINTMENT_STATUSES = [
  'REQUESTED',
  'COUNTER_OFFERED',
  'APPROVED',
  'REJECTED',
  'EXPIRED',
  'CANCELLED',
  'RESCHEDULED',
  'COMPLETED',
  'NO_SHOW',
] as const;

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

const NEXT: Readonly<Record<AppointmentStatus, readonly AppointmentStatus[]>> = {
  REQUESTED: ['APPROVED', 'REJECTED', 'COUNTER_OFFERED', 'EXPIRED', 'CANCELLED'],
  COUNTER_OFFERED: ['APPROVED', 'EXPIRED', 'CANCELLED'],
  APPROVED: ['CANCELLED', 'RESCHEDULED', 'COMPLETED', 'NO_SHOW'],
  REJECTED: [],
  EXPIRED: [],
  CANCELLED: [],
  RESCHEDULED: [],
  COMPLETED: [],
  NO_SHOW: [],
};

/** The statuses an appointment may move to from `from`. Empty for a final status. */
export const nextStatuses = (from: AppointmentStatus): readonly AppointmentStatus[] => NEXT[from];

export const canTransition = (from: AppointmentStatus, to: AppointmentStatus): boolean =>
  NEXT[from].includes(to);

export const isFinalStatus = (status: AppointmentStatus): boolean => NEXT[status].length === 0;

/** Requests still waiting for an answer; these count against a contact's open-request cap (BR-BKG-005). */
export const OPEN_REQUEST_STATUSES = [
  'REQUESTED',
  'COUNTER_OFFERED',
] as const satisfies readonly AppointmentStatus[];

export const isOpenRequest = (status: AppointmentStatus): boolean =>
  (OPEN_REQUEST_STATUSES as readonly AppointmentStatus[]).includes(status);
