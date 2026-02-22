import * as Notifications from "expo-notifications";
import { useCallback, useEffect, useState } from "react";

import type { RideItem } from "@/components/organisms/location-search-content";
import { SelectRide } from "@/components/organisms";
import { usePageTracking } from "@/hooks/use-page-tracking";
import { getDepartureValidationError } from "@/lib/datetime-utils";
import { toUserFriendlyError } from "@/lib/error-utils";
import {
  createTrip,
  getTrips,
  isLongaApiConfigured,
  putPushToken,
} from "@/lib/longa-api";
import { tripResponseToRideItem } from "@/lib/trip-utils";
import { generateUUID } from "@/lib/uuid";
import { useUser } from "@/contexts/user-context";

import rideData from "@/components/organisms/location-search/data.json";

export type SelectRidePageProps = {
  pickupLocation?: string;
  destinationName?: string;
  selectedDateTime?: string;
  pickupLat?: string;
  pickupLng?: string;
  destinationLat?: string;
  destinationLng?: string;
  items?: RideItem[];
  isLoading?: boolean;
  /** For testing: inject fetch error to simulate API failure. */
  fetchError?: string | null;
};

const DEFAULT_ITEMS = rideData as RideItem[];

export function SelectRidePage({
  pickupLocation,
  destinationName,
  selectedDateTime,
  pickupLat,
  pickupLng,
  destinationLat,
  destinationLng,
  items: itemsProp,
  isLoading: isLoadingProp,
  fetchError: fetchErrorProp,
}: SelectRidePageProps = {}) {
  usePageTracking("SelectRide");
  const { identifierForVendor } = useUser();
  const hasRequiredParams = Boolean(
    pickupLat &&
      pickupLng &&
      destinationLat &&
      destinationLng &&
      selectedDateTime,
  );
  const [items, setItems] = useState<RideItem[]>(itemsProp ?? DEFAULT_ITEMS);
  const [isLoading, setIsLoading] = useState(
    isLoadingProp ?? Boolean(isLongaApiConfigured() && hasRequiredParams),
  );
  const [fetchError, setFetchError] = useState<string | null>(null);

  // getTrips is a public search endpoint and does not require user context (X-Identifier-For-Vendor)
  const fetchTrips = useCallback(async () => {
    if (!isLongaApiConfigured()) {
      setItems(DEFAULT_ITEMS);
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
        role: "driver",
        pickupLat: Number(pickupLat),
        pickupLng: Number(pickupLng),
        destinationLat: Number(destinationLat),
        destinationLng: Number(destinationLng),
        departureAt: selectedDateTime!,
      });
      setItems(trips.map(tripResponseToRideItem));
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
    if (itemsProp !== undefined) {
      setItems(itemsProp);
      return;
    }
    if (isLoadingProp !== undefined) {
      setIsLoading(isLoadingProp);
      return;
    }
    fetchTrips();
  }, [fetchTrips, itemsProp, isLoadingProp]);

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
        role: "rider",
        pickupAddress: pickupLocation ?? "",
        pickupLat: Number(pickupLat),
        pickupLng: Number(pickupLng),
        destinationAddress: destinationName ?? "",
        destinationLat: Number(destinationLat),
        destinationLng: Number(destinationLng),
        departureAt: selectedDateTime!,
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
  ]);

  const validateBeforeConfirm = useCallback(
    async (selectedItem: RideItem) => {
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
        role: "driver",
        pickupLat: Number(pickupLat),
        pickupLng: Number(pickupLng),
        destinationLat: Number(destinationLat),
        destinationLng: Number(destinationLng),
        departureAt: selectedDateTime,
      });
      const stillAvailable = trips.some((t) => t.id === selectedItem.tripId);
      return stillAvailable
        ? null
        : "This trip is no longer available. Please select another.";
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

  return (
    <SelectRide
      testID="select-ride-page"
      screenName="select_ride"
      title="Select ride"
      pickupLocation={pickupLocation}
      destinationName={destinationName}
      selectedDateTime={selectedDateTime}
      pickupLat={pickupLat}
      pickupLng={pickupLng}
      destinationLat={destinationLat}
      destinationLng={destinationLng}
      primaryActionLabel="Confirm ride"
      items={items}
      isLoading={isLoading}
      fetchError={fetchErrorProp ?? fetchError}
      onNotifyMe={
        isLongaApiConfigured() &&
        hasRequiredParams &&
        selectedDateTime !== undefined &&
        getDepartureValidationError(selectedDateTime) === null
          ? handleNotifyMe
          : undefined
      }
      validateBeforeConfirm={
        isLongaApiConfigured() && hasRequiredParams ? validateBeforeConfirm : undefined
      }
    />
  );
}
