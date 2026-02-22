import { MatchSuccessPage } from "@/components/pages";
import { useLocalSearchParams } from "expo-router";

export default function MatchSuccessScreen() {
  const {
    pickupLocation,
    destinationName,
    selectedDateTime,
  } = useLocalSearchParams<{
    pickupLocation?: string;
    destinationName?: string;
    selectedDateTime?: string;
  }>();

  return (
    <MatchSuccessPage
      pickupLocation={pickupLocation as string | undefined}
      destinationName={destinationName as string | undefined}
      selectedDateTime={selectedDateTime as string | undefined}
    />
  );
}
