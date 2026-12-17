// BR-BKG-011: a request holds one to three services, and the calendar block it needs is the sum of each
// service's duration plus that service's buffer. The block end includes the buffer, exactly as
// schedule_entry.end_at does, so the overlap constraint and the availability engine agree.

export const MIN_SERVICES_PER_REQUEST = 1;
export const MAX_SERVICES_PER_REQUEST = 3;

export interface ServiceTiming {
  readonly durationMinutes: number;
  readonly bufferMinutes: number;
}

export class ServiceSelectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ServiceSelectionError';
  }
}

/** Calendar minutes needed for the selected services, buffers included. */
export function bookingLengthMinutes(services: readonly ServiceTiming[]): number {
  if (services.length < MIN_SERVICES_PER_REQUEST || services.length > MAX_SERVICES_PER_REQUEST) {
    throw new ServiceSelectionError(
      `Select ${MIN_SERVICES_PER_REQUEST} to ${MAX_SERVICES_PER_REQUEST} services, not ${services.length}.`,
    );
  }
  let total = 0;
  for (const { durationMinutes, bufferMinutes } of services) {
    if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) {
      throw new ServiceSelectionError(
        'A service duration must be a whole number of minutes above 0.',
      );
    }
    if (!Number.isInteger(bufferMinutes) || bufferMinutes < 0) {
      throw new ServiceSelectionError(
        'A service buffer must be a whole number of minutes, 0 or more.',
      );
    }
    total += durationMinutes + bufferMinutes;
  }
  return total;
}
