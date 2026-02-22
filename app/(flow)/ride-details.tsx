import { RideDetailsPage } from "@/components/pages";
import { useLocalSearchParams } from "expo-router";

export default function RideDetailsScreen() {
  const {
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
  } = useLocalSearchParams<{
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
  }>();

  return (
    <RideDetailsPage
      pickupLocation={pickupLocation as string | undefined}
      destinationName={destinationName as string | undefined}
      selectedDateTime={selectedDateTime as string | undefined}
      selectedIndex={selectedIndex as string | undefined}
      selectedDriver={selectedDriver as string | undefined}
      selectedPrice={selectedPrice as string | undefined}
      tripId={tripId as string | undefined}
      pickupLat={pickupLat as string | undefined}
      pickupLng={pickupLng as string | undefined}
      destinationLat={destinationLat as string | undefined}
      destinationLng={destinationLng as string | undefined}
    />
  );
}
