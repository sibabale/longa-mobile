import { tripResponseToRideItem } from "./trip-utils";
import type { TripResponse } from "@/lib/longa-api";

describe("trip-utils", () => {
  describe("tripResponseToRideItem", () => {
    it("converts TripResponse to RideItem with formatted date and time", () => {
      const trip: TripResponse = {
        id: "trip-123",
        userId: "u1",
        role: "driver",
        status: "active",
        pickupAddress: "Cape Town",
        pickupLat: -33.9,
        pickupLng: 18.4,
        destinationAddress: "Johannesburg",
        destinationLat: -26.2,
        destinationLng: 28.0,
        departureAt: "2026-03-15T14:30:00.000Z",
        priceDisplay: "R 50",
        createdAt: "2026-02-01T00:00:00Z",
      };

      const result = tripResponseToRideItem(trip);

      expect(result).toMatchObject({
        driver: "Driver",
        tripId: "trip-123",
        price: "R 50",
      });
      expect(typeof result.date).toBe("string");
      expect(result.date.length).toBeGreaterThan(0);
      expect(typeof result.time).toBe("string");
      expect(result.time.length).toBeGreaterThan(0);
    });

    it("shows em dash when priceDisplay is null or undefined", () => {
      const trip: TripResponse = {
        id: "trip-456",
        userId: "u2",
        role: "rider",
        status: "active",
        pickupAddress: "A",
        pickupLat: 0,
        pickupLng: 0,
        destinationAddress: "B",
        destinationLat: 0,
        destinationLng: 0,
        departureAt: "2026-03-20T08:00:00Z",
        createdAt: "2026-02-01T00:00:00Z",
      };

      const result = tripResponseToRideItem(trip);

      expect(result.price).toBe("—");
    });
  });
});
