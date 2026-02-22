import type { TripResponse } from "@/lib/longa-api";
import type { RideItem } from "@/components/organisms/location-search-content";

export function tripResponseToRideItem(trip: TripResponse): RideItem {
  const d = new Date(trip.departureAt);
  const date = d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const time = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  const price = trip.priceDisplay ?? "—";
  return {
    driver: "Driver",
    date,
    time,
    price,
    tripId: trip.id,
  };
}
