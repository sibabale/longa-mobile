import { DriverDestinationPage } from "@/components/pages";
import { useLocalSearchParams } from "expo-router";

export default function DriverDestinationScreen() {
  const { pickupLocation, pickupLat, pickupLng } = useLocalSearchParams<{
    pickupLocation?: string;
    pickupLat?: string;
    pickupLng?: string;
  }>();

  return (
    <DriverDestinationPage
      pickupLocation={pickupLocation}
      pickupLat={pickupLat}
      pickupLng={pickupLng}
    />
  );
}
