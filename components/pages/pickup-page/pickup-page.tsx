import { LocationSearch } from '@/components/organisms';
import { useUserCountry } from '@/contexts/user-country-context';
import { usePageTracking } from '@/hooks/use-page-tracking';

export function PickupPage() {
  usePageTracking('Pickup');
  const country = useUserCountry();

  return (
    <LocationSearch
      testID="pickup-page"
      title="Where would you like to be picked up?"
      placeholder="Pickup location"
      screenName="pickup"
      useMapboxSearch
      country={country ?? undefined}
      primaryAction={{
        label: 'Continue',
        href: '/(flow)/destination',
        getParams: ({ locationResult, searchText }): Record<string, string> => {
          if (locationResult) {
            return {
              pickupLocation: locationResult.address,
              pickupLat: String(locationResult.coordinates.latitude),
              pickupLng: String(locationResult.coordinates.longitude),
            };
          }
          return searchText ? { pickupLocation: searchText } : {};
        }
      }}
    />
  );
}
