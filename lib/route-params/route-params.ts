/**
 * Validated route params to avoid null/undefined/NaN propagating through the app.
 * Use these helpers when parsing useLocalSearchParams() before passing to components.
 */

export type ValidatedLatLng = {
  lat: number;
  lng: number;
};

export type ValidatedTripParams = {
  pickupLocation: string;
  destinationName: string;
  selectedDateTime: string;
  pickupLat: number;
  pickupLng: number;
  destinationLat: number;
  destinationLng: number;
};

function safeParseFloat(value: string | undefined): number | null {
  if (value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function safeParseInt(value: string | undefined, radix = 10): number | null {
  if (value === undefined || value === "") return null;
  const n = parseInt(value, radix);
  return Number.isFinite(n) ? n : null;
}

/**
 * Parse and validate lat/lng strings. Returns null if invalid.
 */
export function parseLatLng(
  latStr: string | undefined,
  lngStr: string | undefined,
): ValidatedLatLng | null {
  const lat = safeParseFloat(latStr);
  const lng = safeParseFloat(lngStr);
  if (lat === null || lng === null) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

/**
 * Parse selectedIndex from route params. Returns null if invalid or out of range.
 */
export function parseSelectedIndex(
  value: string | undefined,
  maxExclusive: number,
): number | null {
  const n = safeParseInt(value);
  if (n === null) return null;
  if (n < 0 || n >= maxExclusive) return null;
  return n;
}

/**
 * Validate ISO date string. Returns null if invalid.
 */
export function parseISODateTime(value: string | undefined): string | null {
  if (value === undefined || value === "") return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : value;
}

/**
 * Validate required trip params for booking. Returns null if any required field is invalid.
 */
export function parseTripParams(params: {
  pickupLocation?: string;
  destinationName?: string;
  selectedDateTime?: string;
  pickupLat?: string;
  pickupLng?: string;
  destinationLat?: string;
  destinationLng?: string;
}): ValidatedTripParams | null {
  const pickup = params.pickupLocation?.trim();
  const destination = params.destinationName?.trim();
  const datetime = parseISODateTime(params.selectedDateTime);
  const pickupCoords = parseLatLng(params.pickupLat, params.pickupLng);
  const destCoords = parseLatLng(params.destinationLat, params.destinationLng);

  if (
    !pickup ||
    !destination ||
    !datetime ||
    !pickupCoords ||
    !destCoords
  ) {
    return null;
  }

  return {
    pickupLocation: pickup,
    destinationName: destination,
    selectedDateTime: datetime,
    pickupLat: pickupCoords.lat,
    pickupLng: pickupCoords.lng,
    destinationLat: destCoords.lat,
    destinationLng: destCoords.lng,
  };
}
