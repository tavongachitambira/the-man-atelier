// Public API of the booking module (architecture-design.md §1): appointment requests, their lifecycle and
// manage tokens. Other code imports from '@/modules/booking' only, never from files inside it.
export {
  createSubmitDeps,
  REQUEST_ACKNOWLEDGEMENT_EVENT,
  submitAppointmentRequest,
} from './application/submit-request';
export type {
  FieldIssue,
  SubmitRequestDeps,
  SubmitRequestResult,
  SubmittedRequest,
} from './application/submit-request';
export {
  createGuestDeps,
  handleOpenManageLink,
  handleSubmitRequest,
} from './application/guest-operations';
export type {
  GuestDeps,
  GuestFailure,
  GuestOutcome,
  ManageData,
  RequestContext,
  SubmitData,
} from './application/guest-operations';
export { getManagedAppointment } from './application/manage-link';
export type {
  ManageLinkDeps,
  ManagedAppointment,
  ManagedAppointmentResult,
} from './application/manage-link';
export { RATE_LIMIT_RULES, rateLimitKey } from './application/rate-limits';
export type { RateLimitName } from './application/rate-limits';
export { hashManageToken } from './application/manage-token';
export { looksLikeManageToken } from './domain/token';
export { canTransition, nextStatuses } from './domain/status';
export type { AppointmentStatus } from './domain/status';
export { createAcknowledgementHandler } from './application/acknowledgement';
export type { AcknowledgementDeps } from './application/acknowledgement';
export { estimateText } from './application/estimate-text';
export { estimateTotal } from './domain/estimate';
export type { Estimate } from './domain/estimate';
export { drainBookingOutbox } from './application/outbox-job';
