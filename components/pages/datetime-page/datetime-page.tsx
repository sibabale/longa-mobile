import { DateTimePick } from "@/components/organisms";
import { usePageTracking } from "@/hooks/use-page-tracking";
import { getShortAddress } from "@/lib/address-utils";
import { getDepartureValidationError } from "@/lib/datetime-utils";

export type DateTimePageProps = {
  destinationName?: string;
  pickupLocation?: string;
  pickupLat?: string;
  pickupLng?: string;
  destinationLat?: string;
  destinationLng?: string;
  /** For testing; defaults to now. */
  defaultDate?: Date;
};

export function DateTimePage({
  destinationName,
  pickupLocation,
  pickupLat,
  pickupLng,
  destinationLat,
  destinationLng,
  defaultDate,
}: DateTimePageProps = {}) {
  usePageTracking("DateTime");

  const title = destinationName
    ? `When do you want to leave for ${getShortAddress(destinationName)}?`
    : "When do you want to leave?";

  return (
    <DateTimePick
      testID="datetime-page"
      screenName="datetime"
      title={title}
      subtitle={pickupLocation ? `From ${getShortAddress(pickupLocation)}` : undefined}
      primaryActionLabel="Confirm"
      primaryActionHref="/(flow)/select-ride"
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
