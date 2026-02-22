import { DriverDateTimePage } from "@/components/pages";
import { useLocalSearchParams } from "expo-router";

export default function DriverDateTimeScreen() {
  const params = useLocalSearchParams<{
    pickupLocation?: string;
    destinationName?: string;
    pickupLat?: string;
    pickupLng?: string;
    destinationLat?: string;
    destinationLng?: string;
  }>();

  return <DriverDateTimePage {...params} />;
}
