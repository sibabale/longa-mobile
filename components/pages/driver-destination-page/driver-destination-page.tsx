import { LocationSearch } from "@/components/organisms";
import { useUserCountry } from "@/contexts/user-country-context";
import { usePageTracking } from "@/hooks/use-page-tracking";

export type DriverDestinationPageProps = {
  pickupLocation?: string;
  pickupLat?: string;
  pickupLng?: string;
};

export function DriverDestinationPage({
  pickupLocation,
  pickupLat,
  pickupLng,
}: DriverDestinationPageProps = {}) {
  usePageTracking("DriverDestination");
  const country = useUserCountry();
  const proximity =
    pickupLng && pickupLat ? `${pickupLng},${pickupLat}` : undefined;

  return (
    <LocationSearch
      testID="driver-destination-page"
      title="Where are you heading?"
      placeholder="Destination"
      screenName="driver-destination"
      useMapboxSearch
      country={country ?? undefined}
      proximity={proximity}
      primaryAction={{
        label: "Continue",
        href: "/(flow)/driver-datetime",
        getParams: ({ locationResult, selected }): Record<string, string> => {
          const params: Record<string, string> = {};
          if (pickupLocation) params.pickupLocation = pickupLocation;
          if (pickupLat) params.pickupLat = pickupLat;
          if (pickupLng) params.pickupLng = pickupLng;
          if (locationResult) {
            params.destinationName = locationResult.address;
            params.destinationLat = String(locationResult.coordinates.latitude);
            params.destinationLng = String(locationResult.coordinates.longitude);
          } else if (selected) {
            params.destinationName = selected.location;
          }
          return params;
        },
      }}
    />
  );
}
