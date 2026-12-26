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
export { hashManageToken } from './application/manage-token';
export { looksLikeManageToken } from './domain/token';
export { canTransition, nextStatuses } from './domain/status';
export type { AppointmentStatus } from './domain/status';
