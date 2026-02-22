import { DriverPricePick } from "@/components/organisms";
import { usePageTracking } from "@/hooks/use-page-tracking";

export type DriverPricePageProps = {
  pickupLocation?: string;
  destinationName?: string;
  selectedDateTime?: string;
  pickupLat?: string;
  pickupLng?: string;
  destinationLat?: string;
  destinationLng?: string;
};

export function DriverPricePage({
  pickupLocation,
  destinationName,
  selectedDateTime,
  pickupLat,
  pickupLng,
  destinationLat,
  destinationLng,
}: DriverPricePageProps = {}) {
  usePageTracking("DriverPrice");

  return (
    <DriverPricePick
      testID="driver-price-page"
      screenName="driver-price"
      title="What's your price per seat?"
      primaryActionHref="/(flow)/driver-select-ride"
      primaryActionGetParams={(priceDisplay) => {
        const params: Record<string, string> = {
          priceDisplay,
        };
        if (pickupLocation) params.pickupLocation = pickupLocation;
        if (destinationName) params.destinationName = destinationName;
        if (selectedDateTime) params.selectedDateTime = selectedDateTime;
        if (pickupLat) params.pickupLat = pickupLat;
        if (pickupLng) params.pickupLng = pickupLng;
        if (destinationLat) params.destinationLat = destinationLat;
        if (destinationLng) params.destinationLng = destinationLng;
        return params;
      }}
    />
  );
}
