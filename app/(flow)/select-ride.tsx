import { SelectRidePage } from "@/components/pages";
import { useLocalSearchParams } from "expo-router";

export default function SelectRideScreen() {
  const params = useLocalSearchParams<{
    pickupLocation?: string;
    destinationName?: string;
    selectedDateTime?: string;
    pickupLat?: string;
    pickupLng?: string;
    destinationLat?: string;
    destinationLng?: string;
  }>();

  return (
    <SelectRidePage
      pickupLocation={params.pickupLocation}
      destinationName={params.destinationName}
      selectedDateTime={params.selectedDateTime}
      pickupLat={params.pickupLat}
      pickupLng={params.pickupLng}
      destinationLat={params.destinationLat}
      destinationLng={params.destinationLng}
    />
  );
}
