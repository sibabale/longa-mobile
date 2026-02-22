import { DestinationPage } from '@/components/pages';
import { useLocalSearchParams } from 'expo-router';

export default function DestinationScreen() {
  const { pickupLocation, pickupLat, pickupLng } = useLocalSearchParams<{
    pickupLocation?: string;
    pickupLat?: string;
    pickupLng?: string;
  }>();

  return (
    <DestinationPage
      pickupLocation={pickupLocation}
      pickupLat={pickupLat}
      pickupLng={pickupLng}
    />
  );
}
