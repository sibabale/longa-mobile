import { Icon, Text } from "@/components/atoms";
import { PriceInput } from "@/components/molecules";
import { useCaptureEvent } from "@/hooks/use-capture-event";
import { useCurrency } from "@/hooks/use-currency";
import type { Href } from "expo-router";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "styled-components/native";

import {
  BackButton,
  Container,
  ContentSection,
  HeaderRow,
  PrimaryActionButton,
  PrimaryActionLabel,
  TitleSection,
} from "./driver-price-pick.styles";

export type DriverPricePickProps = {
  testID: string;
  screenName: string;
  title?: string;
  primaryActionHref: Href;
  primaryActionGetParams: (priceDisplay: string) => Record<string, string>;
};

const MIN_PRICE_CENTS = 100;

export function DriverPricePick({
  testID,
  screenName,
  title = "What's your price per seat?",
  primaryActionHref,
  primaryActionGetParams,
}: DriverPricePickProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const capture = useCaptureEvent();
  const { currencySymbol } = useCurrency();
  const [priceCents, setPriceCents] = useState(0);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleBackPress = useCallback(() => {
    capture(`${screenName.toLowerCase()}_back_pressed`, { screen: screenName });
    router.back();
  }, [capture, router, screenName]);

  const handleConfirmPress = useCallback(() => {
    setValidationError(null);
    if (priceCents < MIN_PRICE_CENTS) {
      setValidationError(`Please enter at least ${currencySymbol}1.`);
      return;
    }
    const amount = (priceCents / 100).toFixed(0);
    const priceDisplay = `${currencySymbol} ${amount}`;
    capture(`${screenName.toLowerCase()}_confirm_pressed`, {
      screen: screenName,
      priceDisplay,
    });
    const params = primaryActionGetParams(priceDisplay);
    router.push({
      pathname: primaryActionHref,
      params,
    } as Parameters<typeof router.push>[0]);
  }, [capture, currencySymbol, primaryActionGetParams, primaryActionHref, priceCents, router, screenName]);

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
      <ContentSection>
        {validationError && (
          <Text
            testID={`${testID}-validation-error`}
            fontSize="14px"
            fontFamily={theme.fonts.regular}
            color={theme.colors.error ?? "#DC3545"}
            style={{ marginBottom: 8 }}
          >
            {validationError}
          </Text>
        )}
        <PriceInput
          testID={`${testID}-price-input`}
          value={priceCents}
          onChangePriceCents={setPriceCents}
          placeholder="0"
          minCents={MIN_PRICE_CENTS}
          currencySymbol={currencySymbol}
        />
      </ContentSection>
      <ContentSection style={{ paddingBottom: insets.bottom + 24 }}>
        <PrimaryActionButton
          testID={`${testID}-confirm-button`}
          onPress={handleConfirmPress}
          disabled={priceCents < MIN_PRICE_CENTS}
          accessibilityRole="button"
          accessibilityLabel="Continue"
          accessibilityState={{ disabled: priceCents < MIN_PRICE_CENTS }}
          style={({ pressed }) =>
            pressed && priceCents >= MIN_PRICE_CENTS ? { opacity: 0.8 } : undefined
          }
        >
          <PrimaryActionLabel>Continue</PrimaryActionLabel>
        </PrimaryActionButton>
      </ContentSection>
    </Container>
  );
}
