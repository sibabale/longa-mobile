import * as Notifications from "expo-notifications";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "expo-router";

import type { RideItem } from "@/components/organisms/location-search-content";
import { SelectRide } from "@/components/organisms";
import { usePageTracking } from "@/hooks/use-page-tracking";
import { getDepartureValidationError } from "@/lib/datetime-utils";
import { toUserFriendlyError } from "@/lib/error-utils";
import {
  createBookingDriverSelect,
  createTrip,
  getTrips,
  isLongaApiConfigured,
  putPushToken,
} from "@/lib/longa-api";
import { useUser } from "@/contexts/user-context";
import { generateUUID } from "@/lib/uuid";

export type DriverSelectRidePageProps = {
  pickupLocation?: string;
  destinationName?: string;
  selectedDateTime?: string;
  pickupLat?: string;
  pickupLng?: string;
  destinationLat?: string;
  destinationLng?: string;
  priceDisplay?: string;
};

/** Rider trip: show pickup → destination, date and time */
function riderTripToRideItem(trip: {
  id: string;
  pickupAddress: string;
  destinationAddress: string;
  departureAt: string;
}) {
  const d = new Date(trip.departureAt);
  const pickup = getShortAddress(trip.pickupAddress);
  const destination = getShortAddress(trip.destinationAddress);
  const route = destination ? `${pickup} → ${destination}` : pickup;
  return {
    driver: route,
    date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    time: d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }),
    price: "",
    tripId: trip.id,
  } satisfies RideItem;
}

function getShortAddress(addr: string): string {
  const parts = addr.split(",");
  return parts[0]?.trim() || addr.slice(0, 30);
}

export function DriverSelectRidePage({
  pickupLocation,
  destinationName,
  selectedDateTime,
  pickupLat,
  pickupLng,
  destinationLat,
  destinationLng,
  priceDisplay,
}: DriverSelectRidePageProps = {}) {
  usePageTracking("DriverSelectRide");
  const { identifierForVendor } = useUser();
  const hasRequiredParams = Boolean(
    pickupLat &&
      pickupLng &&
      destinationLat &&
      destinationLng &&
      selectedDateTime &&
      priceDisplay,
  );
  const [items, setItems] = useState<RideItem[]>([]);
  const [isLoading, setIsLoading] = useState(
    Boolean(isLongaApiConfigured() && hasRequiredParams),
  );
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchRiderTrips = useCallback(async () => {
    if (!isLongaApiConfigured()) {
      setItems([]);
      setIsLoading(false);
      return;
    }
    if (!hasRequiredParams) {
      setIsLoading(false);
      setItems([]);
      return;
    }
    const departureError = selectedDateTime
      ? getDepartureValidationError(selectedDateTime)
      : null;
    if (departureError) {
      setFetchError(departureError);
      setItems([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setFetchError(null);
    try {
      const trips = await getTrips({
        role: "rider",
        pickupLat: Number(pickupLat),
        pickupLng: Number(pickupLng),
        destinationLat: Number(destinationLat),
        destinationLng: Number(destinationLng),
        departureAt: selectedDateTime!,
      });
      setItems(trips.map((t) => riderTripToRideItem(t)));
    } catch (e) {
      const { message } = toUserFriendlyError(e);
      setFetchError(message);
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [
    hasRequiredParams,
    pickupLat,
    pickupLng,
    destinationLat,
    destinationLng,
    selectedDateTime,
  ]);

  useEffect(() => {
    fetchRiderTrips();
  }, [fetchRiderTrips]);

  const handleNotifyMe = useCallback(async () => {
    if (
      !identifierForVendor ||
      !hasRequiredParams ||
      !isLongaApiConfigured()
    ) {
      throw new Error("Missing required data to register for notifications.");
    }
    const idempotencyKey = generateUUID();
    await createTrip(
      identifierForVendor,
      {
        role: "driver",
        pickupAddress: pickupLocation ?? "",
        pickupLat: Number(pickupLat),
        pickupLng: Number(pickupLng),
        destinationAddress: destinationName ?? "",
        destinationLat: Number(destinationLat),
        destinationLng: Number(destinationLng),
        departureAt: selectedDateTime!,
        priceDisplay: priceDisplay!,
      },
      idempotencyKey,
    );
    try {
      const PUSH_TOKEN_TIMEOUT_MS = 10_000;
      const tokenPromise = Notifications.getExpoPushTokenAsync();
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Push token timeout")), PUSH_TOKEN_TIMEOUT_MS),
      );
      const { data: token } = await Promise.race([tokenPromise, timeoutPromise]);
      await putPushToken(identifierForVendor, token);
    } catch {
      if (__DEV__) {
        console.warn("[NotifyMe] Push token registration skipped or failed");
      }
    }
  }, [
    identifierForVendor,
    hasRequiredParams,
    pickupLocation,
    pickupLat,
    pickupLng,
    destinationName,
    destinationLat,
    destinationLng,
    selectedDateTime,
    priceDisplay,
  ]);

  const router = useRouter();

  const validateBeforeConfirm = useCallback(
    async (
      selectedItem: RideItem,
      _selectedIndex: number,
    ): Promise<string | null> => {
      if (
        !isLongaApiConfigured() ||
        !hasRequiredParams ||
        !selectedItem.tripId ||
        !pickupLat ||
        !pickupLng ||
        !destinationLat ||
        !destinationLng ||
        !selectedDateTime
      ) {
        return null;
      }
      const trips = await getTrips({
        role: "rider",
        pickupLat: Number(pickupLat),
        pickupLng: Number(pickupLng),
        destinationLat: Number(destinationLat),
        destinationLng: Number(destinationLng),
        departureAt: selectedDateTime,
      });
      const stillAvailable = trips.some((t) => t.id === selectedItem.tripId);
      return stillAvailable
        ? null
        : "This rider is no longer available. Please select another.";
    },
    [
      hasRequiredParams,
      pickupLat,
      pickupLng,
      destinationLat,
      destinationLng,
      selectedDateTime,
    ],
  );

  const handleConfirmRider = useCallback(
    async (selectedItem: RideItem) => {
      if (
        !identifierForVendor ||
        !hasRequiredParams ||
        !isLongaApiConfigured() ||
        !selectedItem.tripId
      ) {
        throw new Error("Missing required data to confirm rider.");
      }
      await createBookingDriverSelect(identifierForVendor, {
        riderTripId: selectedItem.tripId,
        pickupAddress: pickupLocation ?? "",
        pickupLat: Number(pickupLat),
        pickupLng: Number(pickupLng),
        destinationAddress: destinationName ?? "",
        destinationLat: Number(destinationLat),
        destinationLng: Number(destinationLng),
        departureAt: selectedDateTime!,
        priceDisplay: priceDisplay!,
      });
      router.replace({
        pathname: "/(flow)/match-success",
        params: {
          pickupLocation: pickupLocation ?? "",
          destinationName: destinationName ?? "",
          selectedDateTime: selectedDateTime!,
        },
      } as Parameters<typeof router.replace>[0]);
    },
    [
      identifierForVendor,
      hasRequiredParams,
      pickupLocation,
      pickupLat,
      pickupLng,
      destinationName,
      destinationLat,
      destinationLng,
      selectedDateTime,
      priceDisplay,
      router,
    ],
  );

  return (
    <SelectRide
      testID="driver-select-ride-page"
      screenName="driver_select_ride"
      title="Riders looking for this route"
      pickupLocation={pickupLocation}
      destinationName={destinationName}
      selectedDateTime={selectedDateTime}
      pickupLat={pickupLat}
      pickupLng={pickupLng}
      destinationLat={destinationLat}
      destinationLng={destinationLng}
      primaryActionLabel="Confirm"
      items={items}
      isLoading={isLoading}
      fetchError={fetchError}
      onNotifyMe={
        isLongaApiConfigured() &&
        hasRequiredParams &&
        selectedDateTime !== undefined &&
        getDepartureValidationError(selectedDateTime) === null
          ? handleNotifyMe
          : undefined
      }
      validateBeforeConfirm={
        isLongaApiConfigured() && hasRequiredParams
          ? validateBeforeConfirm
          : undefined
      }
      onConfirm={
        isLongaApiConfigured() && hasRequiredParams && items.length > 0
          ? handleConfirmRider
          : undefined
      }
    />
  );
}
