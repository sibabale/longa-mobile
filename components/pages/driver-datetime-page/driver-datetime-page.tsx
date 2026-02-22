import { DateTimePick } from "@/components/organisms";
import { usePageTracking } from "@/hooks/use-page-tracking";
import { getShortAddress } from "@/lib/address-utils";
import { getDepartureValidationError } from "@/lib/datetime-utils";

export type DriverDateTimePageProps = {
  destinationName?: string;
  pickupLocation?: string;
  pickupLat?: string;
  pickupLng?: string;
  destinationLat?: string;
  destinationLng?: string;
  defaultDate?: Date;
};

export function DriverDateTimePage({
  destinationName,
  pickupLocation,
  pickupLat,
  pickupLng,
  destinationLat,
  destinationLng,
  defaultDate,
}: DriverDateTimePageProps = {}) {
  usePageTracking("DriverDateTime");

  const title = destinationName
    ? `When are you leaving for ${getShortAddress(destinationName)}?`
    : "When are you leaving?";

  return (
    <DateTimePick
      testID="driver-datetime-page"
      screenName="driver-datetime"
      title={title}
      subtitle={pickupLocation ? `From ${getShortAddress(pickupLocation)}` : undefined}
      primaryActionLabel="Continue"
      primaryActionHref="/(flow)/driver-price"
      primaryActionGetParams={(selectedDate) => {
        const params: Record<string, string> = {
          selectedDateTime: selectedDate.toISOString(),
        };
        if (pickupLocation) params.pickupLocation = pickupLocation;
        if (destinationName) params.destinationName = destinationName;
        if (pickupLat) params.pickupLat = pickupLat;
        if (pickupLng) params.pickupLng = pickupLng;
        if (destinationLat) params.destinationLat = destinationLat;
        if (destinationLng) params.destinationLng = destinationLng;
        return params;
      }}
      defaultDate={defaultDate ?? new Date()}
      validateBeforeNavigate={getDepartureValidationError}
    />
  );
}
