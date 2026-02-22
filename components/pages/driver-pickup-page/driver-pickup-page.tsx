import { LocationSearch } from "@/components/organisms";
import { useUserCountry } from "@/contexts/user-country-context";
import { usePageTracking } from "@/hooks/use-page-tracking";

export function DriverPickupPage() {
  usePageTracking("DriverPickup");
  const country = useUserCountry();

  return (
    <LocationSearch
      testID="driver-pickup-page"
      title="Where will you pick up riders?"
      placeholder="Pickup location"
      screenName="driver-pickup"
      useMapboxSearch
      country={country ?? undefined}
      primaryAction={{
        label: "Continue",
        href: "/(flow)/driver-destination",
        getParams: ({ locationResult, searchText }): Record<string, string> => {
          if (locationResult) {
            return {
              pickupLocation: locationResult.address,
              pickupLat: String(locationResult.coordinates.latitude),
              pickupLng: String(locationResult.coordinates.longitude),
            };
          }
          return searchText ? { pickupLocation: searchText } : {};
        },
      }}
    />
  );
}
