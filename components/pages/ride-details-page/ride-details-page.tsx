import { RideDetails } from "@/components/organisms";
import { usePageTracking } from "@/hooks/use-page-tracking";

export type RideDetailsPageProps = {
  pickupLocation?: string;
  destinationName?: string;
  selectedDateTime?: string;
  selectedIndex?: string;
  selectedDriver?: string;
  selectedPrice?: string;
  tripId?: string;
  pickupLat?: string;
  pickupLng?: string;
  destinationLat?: string;
  destinationLng?: string;
};

export function RideDetailsPage({
  pickupLocation,
  destinationName,
  selectedDateTime,
  selectedIndex,
  selectedDriver,
  selectedPrice,
  tripId,
  pickupLat,
  pickupLng,
  destinationLat,
  destinationLng,
}: RideDetailsPageProps = {}) {
  usePageTracking("RideDetails");

  const selectedIndexNum =
    selectedIndex != null ? parseInt(selectedIndex, 10) : undefined;

  return (
    <RideDetails
      testID="ride-details-page"
      screenName="ride_details"
      pickupLocation={pickupLocation}
      destinationName={destinationName}
      selectedDateTime={selectedDateTime}
      selectedIndex={selectedIndexNum}
      selectedDriver={selectedDriver}
      selectedPrice={selectedPrice}
      tripId={tripId}
      pickupLat={pickupLat}
      pickupLng={pickupLng}
      destinationLat={destinationLat}
      destinationLng={destinationLng}
    />
  );
}
