/**
 * Longa API client for trips, users, and push tokens.
 */

import { parseErrorResponse } from "@/lib/error-utils";

const LONGA_API_BASE =
  process.env.EXPO_PUBLIC_LONGA_API_URL?.trim()?.replace(/\/$/, "") ?? "";

/** Request timeout in ms. Industry standard: 15-30s for mobile REST APIs. */
const REQUEST_TIMEOUT_MS = 20_000;

function getBaseUrl(): string {
  if (!LONGA_API_BASE) {
    throw new Error(
      "EXPO_PUBLIC_LONGA_API_URL is not set. Add it to your .env file.",
    );
  }
  return LONGA_API_BASE;
}

function longaFetch(
  path: string,
  init?: RequestInit & { headers?: Record<string, string> },
): Promise<Response> {
  const method = (init?.method ?? "GET").toUpperCase();
  const url = `${getBaseUrl()}${path}`;
  const timestamp = new Date().toISOString();

  if (__DEV__) {
    const C = { cyan: "\x1b[36m", yellow: "\x1b[33m", reset: "\x1b[0m" };
    console.log(
      `[Longa API] ${C.yellow}timestamp:${C.reset} ${timestamp} ${C.cyan}path:${C.reset} ${method} ${path}`,
    );
  }

  const headers = new Headers(init?.headers);
  if (LONGA_API_BASE.includes("loca.lt")) {
    headers.set("Bypass-Tunnel-Reminder", "1");
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS,
  );

  const fetchInit: RequestInit = {
    ...init,
    headers,
    signal: controller.signal,
  };

  return fetch(url, fetchInit).then(async (res) => {
    clearTimeout(timeoutId);
    if (__DEV__) {
      const doneAt = new Date().toISOString();
      const status = res.status;
      const statusLabel = status >= 400 ? "❌" : "✓";
      const C = {
        cyan: "\x1b[36m",
        yellow: "\x1b[33m",
        green: "\x1b[32m",
        red: "\x1b[31m",
        reset: "\x1b[0m",
      };
      const statusColor = status >= 400 ? C.red : C.green;
      console.log(
        `[Longa API] ${C.yellow}timestamp:${C.reset} ${doneAt} ${C.cyan}path:${C.reset} ${method} ${path} ${statusColor}status:${C.reset} ${status} ${statusLabel}`,
      );
      if (status >= 400) {
        const text = await res.clone().text();
        if (text) console.log(`[Longa API] Error body: ${text.slice(0, 200)}`);
      }
    }
    return res;
  }).catch((err) => {
    clearTimeout(timeoutId);
    if (err.name === "AbortError") {
      throw new Error("Request took too long. Please try again.");
    }
    throw err;
  });
}

const DEFAULT_ERROR_MESSAGE = "Something went wrong. Please try again later.";

async function throwOnApiError(res: Response): Promise<void> {
  if (res.ok) return;
  const text = await res.text();
  const parsed = parseErrorResponse(text);
  const message = parsed?.message ?? DEFAULT_ERROR_MESSAGE;
  if (__DEV__ && parsed?.error) {
    console.warn("[Longa API] Raw error:", parsed.error);
  }
  throw new Error(message);
}

async function longaFetchOk<T>(
  path: string,
  init?: RequestInit & { headers?: Record<string, string> },
  parse: (r: Response) => Promise<T> = (r) => r.json(),
): Promise<T> {
  const res = await longaFetch(path, init);
  await throwOnApiError(res);
  return parse(res);
}

export type UserResponse = {
  id: string;
  identifierForVendor: string;
  deviceModel?: string;
  deviceMake?: string;
  createdAt: string;
};

export type TripResponse = {
  id: string;
  userId: string;
  role: string;
  status: string;
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  destinationAddress: string;
  destinationLat: number;
  destinationLng: number;
  departureAt: string;
  priceDisplay?: string;
  createdAt: string;
};

export type CreateUserRequest = {
  identifierForVendor: string;
  deviceModel?: string;
  deviceMake?: string;
};

export async function createOrGetUser(
  request: CreateUserRequest,
): Promise<UserResponse> {
  return longaFetchOk("/users", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });
}

export async function putPushToken(
  identifierForVendor: string,
  token: string,
): Promise<void> {
  await longaFetchOk(
    "/users/me/push-token",
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Identifier-For-Vendor": identifierForVendor,
      },
      body: JSON.stringify({ token }),
    },
    async () => undefined,
  );
}

export type CreateTripRequest = {
  role: "driver" | "rider";
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  destinationAddress: string;
  destinationLat: number;
  destinationLng: number;
  departureAt: string;
  priceDisplay?: string;
};

export async function createTrip(
  identifierForVendor: string,
  request: CreateTripRequest,
  idempotencyKey?: string,
): Promise<TripResponse> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Identifier-For-Vendor": identifierForVendor,
  };
  if (idempotencyKey) {
    headers["Idempotency-Key"] = idempotencyKey;
  }
  return longaFetchOk("/trips", {
    method: "POST",
    headers,
    body: JSON.stringify({ ...request, role: request.role }),
  });
}

export type GetTripsParams = {
  role: "driver" | "rider";
  pickupLat: number;
  pickupLng: number;
  destinationLat: number;
  destinationLng: number;
  departureAt: string;
};

export async function getTrips(params: GetTripsParams): Promise<TripResponse[]> {
  const searchParams = new URLSearchParams({
    role: params.role,
    pickupLat: String(params.pickupLat),
    pickupLng: String(params.pickupLng),
    destinationLat: String(params.destinationLat),
    destinationLng: String(params.destinationLng),
    departureAt: params.departureAt,
  });
  return longaFetchOk(`/trips?${searchParams}`);
}

export function isLongaApiConfigured(): boolean {
  return Boolean(LONGA_API_BASE);
}

export type CreateBookingRequest = {
  driverTripId: string;
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  destinationAddress: string;
  destinationLat: number;
  destinationLng: number;
  departureAt: string;
};

export type BookingResponse = {
  id: string;
  driverTripId: string;
  riderTripId: string;
  createdAt: string;
};

export async function createBooking(
  identifierForVendor: string,
  request: CreateBookingRequest,
): Promise<BookingResponse> {
  return longaFetchOk("/bookings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Identifier-For-Vendor": identifierForVendor,
    },
    body: JSON.stringify({
      driverTripId: request.driverTripId,
      pickupAddress: request.pickupAddress,
      pickupLat: request.pickupLat,
      pickupLng: request.pickupLng,
      destinationAddress: request.destinationAddress,
      destinationLat: request.destinationLat,
      destinationLng: request.destinationLng,
      departureAt: request.departureAt,
    }),
  });
}

export type CreateBookingDriverSelectRequest = {
  riderTripId: string;
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  destinationAddress: string;
  destinationLat: number;
  destinationLng: number;
  departureAt: string;
  priceDisplay: string;
};

export async function createBookingDriverSelect(
  identifierForVendor: string,
  request: CreateBookingDriverSelectRequest,
): Promise<BookingResponse> {
  return longaFetchOk("/bookings/driver-select", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Identifier-For-Vendor": identifierForVendor,
    },
    body: JSON.stringify({
      riderTripId: request.riderTripId,
      pickupAddress: request.pickupAddress,
      pickupLat: request.pickupLat,
      pickupLng: request.pickupLng,
      destinationAddress: request.destinationAddress,
      destinationLat: request.destinationLat,
      destinationLng: request.destinationLng,
      departureAt: request.departureAt,
      priceDisplay: request.priceDisplay,
    }),
  });
}
