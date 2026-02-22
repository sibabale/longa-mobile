import { DriverPricePage } from "@/components/pages";
import { useLocalSearchParams } from "expo-router";

export default function DriverPriceScreen() {
  const params = useLocalSearchParams<{
    pickupLocation?: string;
    destinationName?: string;
    selectedDateTime?: string;
    pickupLat?: string;
    pickupLng?: string;
    destinationLat?: string;
    destinationLng?: string;
  }>();

  return <DriverPricePage {...params} />;
}
