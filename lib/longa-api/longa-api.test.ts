/**
 * @jest-environment node
 */

import { getTrips, isLongaApiConfigured } from "./longa-api";

const originalFetch = global.fetch;
const originalEnv = process.env;

describe("longa-api", () => {
  beforeEach(() => {
    process.env.EXPO_PUBLIC_LONGA_API_URL = "https://api.example.com";
  });

  afterEach(() => {
    global.fetch = originalFetch;
    process.env = originalEnv;
  });

  describe("isLongaApiConfigured", () => {
    it("returns true when EXPO_PUBLIC_LONGA_API_URL is set", () => {
      expect(isLongaApiConfigured()).toBe(true);
    });
  });

  describe("request timeout", () => {
    it("throws user-friendly message when fetch is aborted (timeout)", async () => {
      const abortError = new Error("The operation was aborted.");
      (abortError as Error & { name: string }).name = "AbortError";

      global.fetch = jest.fn().mockRejectedValue(abortError);

      await expect(
        getTrips({
          role: "driver",
          pickupLat: 1,
          pickupLng: 1,
          destinationLat: 2,
          destinationLng: 2,
          departureAt: "2026-03-15T10:00:00Z",
        })
      ).rejects.toThrow("Request took too long. Please try again.");
    });
  });

  describe("getTrips", () => {
    it("returns trips on success", async () => {
      const mockTrips = [
        {
          id: "t1",
          userId: "u1",
          role: "driver",
          status: "active",
          pickupAddress: "A",
          pickupLat: 1,
          pickupLng: 1,
          destinationAddress: "B",
          destinationLat: 2,
          destinationLng: 2,
          departureAt: "2026-03-15T10:00:00Z",
          priceDisplay: "R 50",
          createdAt: "2026-02-01T00:00:00Z",
        },
      ];

      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockTrips),
      });

      const result = await getTrips({
        role: "driver",
        pickupLat: 1,
        pickupLng: 1,
        destinationLat: 2,
        destinationLng: 2,
        departureAt: "2026-03-15T10:00:00Z",
      });

      expect(result).toEqual(mockTrips);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/trips?"),
        expect.any(Object)
      );
    });
  });
});
