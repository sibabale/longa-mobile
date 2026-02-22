import React, { useCallback, useEffect, useState } from "react";
import ContentLoader, { Rect } from "react-content-loader/native";
import { useRouter } from "expo-router";
import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "styled-components/native";

import { BreathingView, Text } from "@/components/atoms";
import { getShortAddress } from "@/lib/address-utils";
import { toUserFriendlyError } from "@/lib/error-utils";
import { createBooking, isLongaApiConfigured } from "@/lib/longa-api";
import { useUser } from "@/contexts/user-context";

import rideData from "@/components/organisms/location-search/data.json";

import {
  ButtonContainer,
  Container,
  ContentSection,
  DoneButton,
  DoneButtonLabel,
  ImageSection,
} from "./ride-details.styles";

import WelcomeImage from "@/components/atoms/images/welcome.svg";

const LOADING_DURATION_MS = 3000;
const CONTENT_PADDING = 64;

export type RideDetailsProps = {
  testID?: string;
  screenName?: string;
  pickupLocation?: string;
  destinationName?: string;
  selectedDateTime?: string;
  selectedIndex?: number;
  selectedDriver?: string;
  selectedPrice?: string;
  tripId?: string;
  pickupLat?: string;
  pickupLng?: string;
  destinationLat?: string;
  destinationLng?: string;
};

function formatDateTime(isoString?: string): string | null {
  if (!isoString) return null;
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return null;
    const dateStr = date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    const timeStr = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    return `${dateStr} at ${timeStr}`;
  } catch {
    return null;
  }
}

const rides = rideData as Array<{ driver: string }>;

function getDriverName(
  selectedIndex?: number,
  selectedDriver?: string,
): string {
  if (selectedDriver) return selectedDriver;
  if (selectedIndex == null || selectedIndex < 0 || selectedIndex >= rides.length) {
    return "Your driver";
  }
  return rides[selectedIndex].driver;
}

export function RideDetails({
  testID = "ride-details",
  screenName = "ride_details",
  pickupLocation = "your pickup",
  destinationName = "your destination",
  selectedDateTime,
  selectedIndex,
  selectedDriver,
  selectedPrice,
  tripId,
  pickupLat,
  pickupLng,
  destinationLat,
  destinationLng,
}: RideDetailsProps) {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { identifierForVendor } = useUser();
  const { width } = useWindowDimensions();
  const contentWidth = width - CONTENT_PADDING;
  const backgroundColor = theme.colors.skeletonBg;
  const foregroundColor = theme.colors.skeletonFg;

  const [isLoading, setIsLoading] = useState(true);
  const [isConfirming, setIsConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), LOADING_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  const canCreateBooking =
    isLongaApiConfigured() &&
    Boolean(
      tripId &&
        identifierForVendor &&
        pickupLat &&
        pickupLng &&
        destinationLat &&
        destinationLng &&
        selectedDateTime &&
        pickupLocation &&
        destinationName,
    );

  const handleDonePress = useCallback(async () => {
    if (canCreateBooking) {
      setIsConfirming(true);
      setConfirmError(null);
      try {
        await createBooking(identifierForVendor!, {
          driverTripId: tripId!,
          pickupAddress: pickupLocation!,
          pickupLat: Number(pickupLat),
          pickupLng: Number(pickupLng),
          destinationAddress: destinationName!,
          destinationLat: Number(destinationLat),
          destinationLng: Number(destinationLng),
          departureAt: selectedDateTime!,
        });
        router.replace({
          pathname: "/(flow)/match-success",
          params: {
            pickupLocation: pickupLocation ?? "",
            destinationName: destinationName ?? "",
            selectedDateTime: selectedDateTime!,
          },
        } as Parameters<typeof router.replace>[0]);
      } catch (e) {
        const { message } = toUserFriendlyError(e);
        setConfirmError(message);
      } finally {
        setIsConfirming(false);
      }
    } else {
      router.replace("/(flow)/(tabs)" as Parameters<typeof router.replace>[0]);
    }
  }, [
    canCreateBooking,
    destinationLat,
    destinationLng,
    destinationName,
    identifierForVendor,
    pickupLat,
    pickupLng,
    pickupLocation,
    router,
    selectedDateTime,
    tripId,
  ]);

  const driverName = getDriverName(selectedIndex, selectedDriver);
  const formattedDateTime = formatDateTime(selectedDateTime);

  if (isLoading) {
    return (
      <Container testID={testID}>
        <BreathingView testID={`${testID}-skeleton-breathing`}>
          <ContentLoader
          testID={`${testID}-skeleton`}
          speed={3}
          width={width}
          height={500}
          backgroundColor={backgroundColor}
          foregroundColor={foregroundColor}
        >
          <Rect
            x="0"
            y="0"
            rx="0"
            ry="0"
            width={width}
            height={400}
          />
          <Rect
            x="32"
            y="432"
            rx="4"
            ry="4"
            width={contentWidth}
            height={14}
          />
          <Rect
            x="32"
            y="458"
            rx="4"
            ry="4"
            width={contentWidth * 0.9}
            height={14}
          />
          <Rect
            x="32"
            y="484"
            rx="4"
            ry="4"
            width={contentWidth * 0.65}
            height={14}
          />
          <Rect
            x="32"
            y="520"
            rx="4"
            ry="4"
            width={contentWidth * 0.5}
            height={14}
          />
        </ContentLoader>
        </BreathingView>
      </Container>
    );
  }

  return (
    <Container testID={testID}>
      <ImageSection testID={`${testID}-image`}>
        <WelcomeImage
          width={width}
          height={400}
          preserveAspectRatio="xMidYMid slice"
        />
      </ImageSection>
      <ContentSection testID={`${testID}-content`}>
        <Text
          testID={`${testID}-message`}
          fontSize="22px"
          textAlign="center"
          fontFamily={theme.fonts.semiBold}
          color={theme.colors.title}
        >
          {driverName} will pick you up at {getShortAddress(pickupLocation)} for
          your trip to {getShortAddress(destinationName)}
        </Text>
        {formattedDateTime && (
          <Text
            testID={`${testID}-datetime`}
            fontSize="18px"
            textAlign="center"
            fontFamily={theme.fonts.regular}
            color={theme.colors.tagline}
            style={{ marginTop: 16 }}
          >
            {formattedDateTime}
          </Text>
        )}
      </ContentSection>
      <ButtonContainer style={{ paddingBottom: insets.bottom + 24 }}>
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
        <DoneButton
          testID={`${testID}-done-button`}
          onPress={handleDonePress}
          disabled={isConfirming}
          accessibilityRole="button"
          accessibilityLabel={canCreateBooking ? "Confirm ride" : "Done"}
          accessibilityState={{ disabled: isConfirming }}
        >
          <DoneButtonLabel>
            {isConfirming
              ? "Confirming..."
              : canCreateBooking
                ? "Confirm ride"
                : "Done"}
          </DoneButtonLabel>
        </DoneButton>
      </ButtonContainer>
    </Container>
  );
}
