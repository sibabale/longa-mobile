import * as Notifications from "expo-notifications";
import { Icon, Text } from "@/components/atoms";
import { getShortAddress } from "@/lib/address-utils";
import { toUserFriendlyError } from "@/lib/error-utils";
import { NoridePages } from "@/components/molecules";
import { useCaptureEvent } from "@/hooks/use-capture-event";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Linking, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "styled-components/native";

import type { RideItem } from "@/components/organisms/location-search-content";
import { LocationSearchContent } from "@/components/organisms/location-search-content";

import { SelectRideLoading } from "./select-ride-loading";

import {
  ActionContainer,
  BackButton,
  Container,
  ContentSection,
  HeaderRow,
  PrimaryActionButton,
  PrimaryActionLabel,
  TitleSection,
} from "@/components/organisms/select-ride/select-ride.styles";

import rideData from "@/components/organisms/location-search/data.json";

export type SelectRideProps = {
  testID: string;
  screenName: string;
  title?: string;
  pickupLocation?: string;
  destinationName?: string;
  selectedDateTime?: string;
  pickupLat?: string;
  pickupLng?: string;
  destinationLat?: string;
  destinationLng?: string;
  items?: RideItem[];
  primaryActionLabel?: string;
  isLoading?: boolean;
  /** Set when API/network failed (4xx, 5xx, or throw). Null = success (0 trips is valid). */
  fetchError?: string | null;
  onNotifyMe?: () => Promise<void>;
  /** Re-validate selected trip before confirming. Returns error message to show, or null to proceed. */
  validateBeforeConfirm?: (
    selectedItem: RideItem,
    selectedIndex: number,
  ) => Promise<string | null>;
  /** When provided, called instead of default navigation. Use for driver selecting rider (creates booking). */
  onConfirm?: (selectedItem: RideItem, selectedIndex: number) => Promise<void>;
};

function formatDateTime(isoString: string): string {
  const d = new Date(isoString);
  const date = d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const time = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${date} • ${time}`;
}

const LOADING_DURATION_MS = 2000;

export function SelectRide({
  testID,
  screenName,
  title = "Select ride",
  pickupLocation,
  destinationName,
  selectedDateTime,
  pickupLat,
  pickupLng,
  destinationLat,
  destinationLng,
  items = rideData as RideItem[],
  primaryActionLabel = "Confirm ride",
  isLoading: isLoadingProp,
  fetchError,
  onNotifyMe,
  validateBeforeConfirm,
  onConfirm: onConfirmOverride,
}: SelectRideProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const capture = useCaptureEvent();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [internalLoading, setInternalLoading] = useState(true);
  const [notifyLoading, setNotifyLoading] = useState(false);
  const [notifyError, setNotifyError] = useState<string | null>(null);
  const [notifySuccess, setNotifySuccess] = useState(false);
  const [notificationPermissionStatus, setNotificationPermissionStatus] =
    useState<"undetermined" | "granted" | "denied">("undetermined");
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const checkNotificationPermission = useCallback(async () => {
    const { status } = await Notifications.getPermissionsAsync();
    setNotificationPermissionStatus(status);
  }, []);

  useEffect(() => {
    checkNotificationPermission();
  }, [checkNotificationPermission]);

  useFocusEffect(
    useCallback(() => {
      checkNotificationPermission();
    }, [checkNotificationPermission]),
  );

  useEffect(() => {
    if (isLoadingProp !== undefined) return;
    const timer = setTimeout(() => setInternalLoading(false), LOADING_DURATION_MS);
    return () => clearTimeout(timer);
  }, [isLoadingProp]);

  const isLoading =
    isLoadingProp !== undefined ? isLoadingProp : internalLoading;

  const handleItemPress = useCallback((index: number) => {
    setSelectedIndex(index);
  }, []);

  const handleNotifyPress = useCallback(async () => {
    if (notifyLoading) return;

    capture(`${screenName.toLowerCase()}_notify_me_pressed`, {
      screen: screenName,
    });
    setNotifyError(null);

    const { status } = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowBadge: true, allowSound: true },
    });

    if (status !== "granted") {
      setNotificationPermissionStatus(status);
      setNotifyError(
        "Notification permission is required to notify you when a matching ride is posted.",
      );
      return;
    }

    setNotificationPermissionStatus("granted");

    if (onNotifyMe) {
      setNotifyLoading(true);
      setNotifySuccess(false);
      try {
        await onNotifyMe();
        setNotifySuccess(true);
      } catch (e) {
        const { message, raw } = toUserFriendlyError(e);
        if (__DEV__) console.warn("[NotifyMe]", raw);
        setNotifyError(message);
      } finally {
        setNotifyLoading(false);
      }
    }
  }, [capture, notifyLoading, onNotifyMe, screenName]);

  const handleOpenSettings = useCallback(() => {
    capture(`${screenName.toLowerCase()}_open_settings_pressed`, {
      screen: screenName,
    });
    Linking.openSettings();
  }, [capture, screenName]);

  const handleBackPress = useCallback(() => {
    capture(`${screenName.toLowerCase()}_back_pressed`, { screen: screenName });
    router.back();
  }, [capture, router, screenName]);

  const handleConfirmPress = useCallback(async () => {
    console.log("handleConfirmPress");
    
    if (selectedIndex === null || !items || selectedIndex < 0 || selectedIndex >= items.length)
      return;
    const selected = items[selectedIndex];
    console.log("selected", selected);
    setConfirmError(null);

    console.log("validateBeforeConfirm", validateBeforeConfirm);
    if (validateBeforeConfirm) {
      console.log("validateBeforeConfirm is not null");
      setIsValidating(true);
      try {
        const error = await validateBeforeConfirm(selected, selectedIndex);
        if (error) {
          setConfirmError(error);
          setIsValidating(false);
          return;
        }
      } catch (e) {
        const { message } = toUserFriendlyError(e);
        setConfirmError(message);
        setIsValidating(false);
        return;
      }
      setIsValidating(false);
    }

    capture(`${screenName.toLowerCase()}_confirm_ride_pressed`, {
      screen: screenName,
      selectedIndex,
    });

    if (onConfirmOverride) {
      setIsValidating(true);
      try {
        await onConfirmOverride(selected, selectedIndex);
      } catch (e) {
        const { message } = toUserFriendlyError(e);
        setConfirmError(message);
      } finally {
        setIsValidating(false);
      }
      return;
    }

    router.push({
      pathname: "/(flow)/terms",
      params: {
        ...(pickupLocation && { pickupLocation }),
        ...(destinationName && { destinationName }),
        ...(selectedDateTime && { selectedDateTime }),
        ...(pickupLat && { pickupLat }),
        ...(pickupLng && { pickupLng }),
        ...(destinationLat && { destinationLat }),
        ...(destinationLng && { destinationLng }),
        ...(selected?.tripId && { tripId: selected.tripId }),
        selectedIndex: String(selectedIndex),
        ...(selected?.driver && { selectedDriver: selected.driver }),
        ...(selected?.price && { selectedPrice: selected.price }),
      },
    } as Parameters<typeof router.push>[0]);
  }, [
    capture,
    destinationName,
    destinationLat,
    destinationLng,
    items,
    pickupLocation,
    pickupLat,
    pickupLng,
    router,
    screenName,
    selectedDateTime,
    selectedIndex,
    onConfirmOverride,
    validateBeforeConfirm,
  ]);

  return (
    <Container testID={testID}>
      <HeaderRow style={{ paddingTop: insets.top + 8 }}>
        <BackButton
          testID={`${testID}-back-button`}
          onPress={handleBackPress}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={({ pressed }) => (pressed ? { opacity: 0.7 } : undefined)}
        >
          <Icon name="arrow-back" size={24} color={theme.colors.title} />
        </BackButton>
      </HeaderRow>
      <TitleSection>
        <Text
          testID={`${testID}-title`}
          fontSize="35px"
          textAlign="left"
          fontFamily={theme.fonts.semiBold}
          color={theme.colors.title}
        >
          {title}
        </Text>
      </TitleSection>
      <ContentSection testID={`${testID}-content`}>
        {(pickupLocation || destinationName || selectedDateTime) && (
          <View testID={`${testID}-trip-summary`} style={{ marginBottom: 16 }}>
            <Text
              textAlign="left"
              fontSize="15px"
              fontFamily={theme.fonts.regular}
              color={theme.colors.tagline}
            >
              {pickupLocation && `From ${getShortAddress(pickupLocation)}`}
            </Text>

            <Text
              textAlign="left"
              fontSize="15px"
              fontFamily={theme.fonts.regular}
              color={theme.colors.tagline}
            >
              {destinationName && `To ${getShortAddress(destinationName)}`}
            </Text>
            <Text
              textAlign="left"
              fontSize="15px"
              fontFamily={theme.fonts.regular}
              color={theme.colors.tagline}
            >
              {selectedDateTime && formatDateTime(selectedDateTime)}
            </Text>
          </View>
        )}
        {isLoading ? (
          <SelectRideLoading testID={`${testID}-loading`} />
        ) : items.length === 0 ? (
          <NoridePages
            header={
              notifySuccess
                ? "You're all set!"
                : notificationPermissionStatus === "denied" &&
                    !fetchError &&
                    !notifyError
                  ? "Notifications are off"
                  : fetchError || notifyError
                    ? "Something went wrong"
                    : "No matching rides for now"
            }
            subheading={
              notifySuccess
                ? "We'll notify you when a matching ride is posted."
                : notificationPermissionStatus === "denied" &&
                    !fetchError &&
                    !notifyError
                  ? "Open Settings to enable notifications for matching rides."
                  : fetchError || notifyError
                    ? notifyError || fetchError || "Please try again later."
                    : "Should we notify you when there is a match"
            }
            buttonLabel={
              notificationPermissionStatus === "denied" && !fetchError && !notifyError
                ? "Open Settings"
                : "Notify me"
            }
            onButtonPress={
              notificationPermissionStatus === "denied" && !fetchError && !notifyError
                ? handleOpenSettings
                : handleNotifyPress
            }
            testID={`${testID}-noride-pages`}
            containerStyle={{ paddingBottom: insets.bottom + 24 }}
            isLoading={notifyLoading}
            showButton={!notifySuccess}
          />
        ) : (
          <LocationSearchContent
            items={items}
            testID={`${testID}-location-search-content`}
            selectedIndex={selectedIndex ?? undefined}
            onItemPress={handleItemPress}
          />
        )}
      </ContentSection>
      {!isLoading && items.length > 0 && (
        <ActionContainer style={{ paddingBottom: insets.bottom + 24 }}>
          {confirmError && (
            <Text
              testID={`${testID}-confirm-error`}
              fontSize="14px"
              fontFamily={theme.fonts.regular}
              color={theme.colors.error ?? "#DC3545"}
              textAlign="center"
              style={{ marginBottom: 8 }}
            >
              {confirmError}
            </Text>
          )}
          <PrimaryActionButton
            testID={`${testID}-confirm-button`}
            onPress={handleConfirmPress}
            disabled={selectedIndex === null || isValidating}
            accessibilityRole="button"
            accessibilityLabel={primaryActionLabel}
            accessibilityState={{ disabled: selectedIndex === null || isValidating }}
            style={({ pressed }) =>
              pressed && selectedIndex !== null && !isValidating
                ? { opacity: 0.8 }
                : undefined
            }
          >
            <PrimaryActionLabel>
              {isValidating ? "Checking availability..." : primaryActionLabel}
            </PrimaryActionLabel>
          </PrimaryActionButton>
        </ActionContainer>
      )}
    </Container>
  );
}
