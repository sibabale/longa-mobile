const BUFFER_MS = 60 * 1000;
const MAX_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Validates that a departure datetime is in the future.
 * Uses a 60-second buffer to avoid edge cases where "now" is considered past.
 */
export function isDepartureInFuture(datetime: string | Date): boolean {
  const d = typeof datetime === "string" ? new Date(datetime) : datetime;
  return d.getTime() > Date.now() + BUFFER_MS;
}

/**
 * Validates that a departure datetime is within 30 days from now.
 */
export function isDepartureWithin30Days(datetime: string | Date): boolean {
  const d = typeof datetime === "string" ? new Date(datetime) : datetime;
  return d.getTime() <= Date.now() + MAX_DAYS_MS;
}

/**
 * Returns validation error message or null if departure datetime is valid.
 * Valid = in the future and within 30 days.
 */
export function getDepartureValidationError(datetime: string | Date): string | null {
  if (!isDepartureInFuture(datetime)) return DEPARTURE_MUST_BE_FUTURE_MESSAGE;
  if (!isDepartureWithin30Days(datetime)) return DEPARTURE_MAX_30_DAYS_MESSAGE;
  return null;
}

export const DEPARTURE_MUST_BE_FUTURE_MESSAGE = "Departure time must be in the future.";
export const DEPARTURE_MAX_30_DAYS_MESSAGE =
  "Departure time must be within 30 days from now.";
