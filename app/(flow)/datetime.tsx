import { DateTimePage } from '@/components/pages';
import { useLocalSearchParams } from 'expo-router';

export default function DateTimeScreen() {
  const {
    destinationName,
    pickupLocation,
    pickupLat,
    pickupLng,
    destinationLat,
    destinationLng,
  } = useLocalSearchParams<{
    destinationName?: string;
    pickupLocation?: string;
    pickupLat?: string;
    pickupLng?: string;
    destinationLat?: string;
    destinationLng?: string;
  }>();

  return (
    <DateTimePage
      destinationName={destinationName}
      pickupLocation={pickupLocation}
      pickupLat={pickupLat}
      pickupLng={pickupLng}
      destinationLat={destinationLat}
      destinationLng={destinationLng}
    />
  );
}
