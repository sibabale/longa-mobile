import { DriverSelectRidePage } from "@/components/pages";
import { useLocalSearchParams } from "expo-router";

export default function DriverSelectRideScreen() {
  const params = useLocalSearchParams<{
    pickupLocation?: string;
    destinationName?: string;
    selectedDateTime?: string;
    pickupLat?: string;
    pickupLng?: string;
    destinationLat?: string;
    destinationLng?: string;
    priceDisplay?: string;
  }>();

  return <DriverSelectRidePage {...params} />;
}
