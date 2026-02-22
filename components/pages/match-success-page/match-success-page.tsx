import { useCallback } from "react";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "styled-components/native";

import { Icon, Text } from "@/components/atoms";
import { usePageTracking } from "@/hooks/use-page-tracking";
import { getShortAddress } from "@/lib/address-utils";

import {
  ButtonContainer,
  Container,
  ContentWrapper,
  GoHomeButton,
  GoHomeButtonLabel,
  IconWrapper,
  TripSummary,
} from "./match-success-page.styles";

export type MatchSuccessPageProps = {
  pickupLocation?: string;
  destinationName?: string;
  selectedDateTime?: string;
  testID?: string;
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

export function MatchSuccessPage({
  pickupLocation = "",
  destinationName = "",
  selectedDateTime,
  testID = "match-success-page",
}: MatchSuccessPageProps) {
  usePageTracking("MatchSuccess");
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const formattedDateTime = formatDateTime(selectedDateTime);

  const handleGoHome = useCallback(() => {
    router.replace("/(flow)/(tabs)" as Parameters<typeof router.replace>[0]);
  }, [router]);

  return (
    <Container testID={testID}>
      <ContentWrapper>
        <IconWrapper>
          <Icon
            name="check-circle"
            size={72}
            color={theme.colors.tint ?? "#0a7ea4"}
            testID={`${testID}-icon`}
          />
        </IconWrapper>
        <Text
          testID={`${testID}-header`}
          fontSize="28px"
          textAlign="center"
          fontFamily={theme.fonts.semiBold}
          color={theme.colors.title}
        >
          You&apos;re matched!
        </Text>
        <Text
          testID={`${testID}-subheading`}
          fontSize="15px"
          textAlign="center"
          fontFamily={theme.fonts.regular}
          color={theme.colors.tagline}
          style={{ marginTop: 8 }}
        >
          Your ride is confirmed.
        </Text>
        {(pickupLocation || destinationName || formattedDateTime) && (
          <TripSummary testID={`${testID}-trip-summary`}>
            {pickupLocation && (
              <Text
                fontSize="15px"
                textAlign="center"
                fontFamily={theme.fonts.regular}
                color={theme.colors.tagline}
                style={{ marginTop: 16 }}
              >
                {getShortAddress(pickupLocation)} → {getShortAddress(destinationName)}
              </Text>
            )}
            {formattedDateTime && (
              <Text
                fontSize="15px"
                textAlign="center"
                fontFamily={theme.fonts.regular}
                color={theme.colors.tagline}
                style={{ marginTop: 4 }}
              >
                {formattedDateTime}
              </Text>
            )}
          </TripSummary>
        )}
      </ContentWrapper>
      <ButtonContainer style={{ paddingBottom: insets.bottom + 24 }}>
        <GoHomeButton
          testID={`${testID}-go-home-button`}
          onPress={handleGoHome}
          accessibilityRole="button"
          accessibilityLabel="Go home"
          style={({ pressed }) => (pressed ? { opacity: 0.8 } : undefined)}
        >
          <GoHomeButtonLabel>Go home</GoHomeButtonLabel>
        </GoHomeButton>
      </ButtonContainer>
    </Container>
  );
}
