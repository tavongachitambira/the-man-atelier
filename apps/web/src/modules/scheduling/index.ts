// Public API of the scheduling module (architecture-design.md §1): working hours, exceptions and the
// availability engine. Other code imports from '@/modules/scheduling' only, never from files inside it.
export { getAvailability, MAX_DAYS_PER_REQUEST } from './application/availability';
export { getBookableStaffId } from './application/staff';
export { getBusinessTimeZone } from './application/time-zone';
export type {
  AvailabilityDay,
  AvailabilityDeps,
  AvailabilityRequest,
  AvailabilityResult,
  OfferedStart,
} from './application/availability';
