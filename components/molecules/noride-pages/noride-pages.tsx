import type { StyleProp, ViewStyle } from "react-native";

import { Text } from "@/components/atoms";
import { useTheme } from "styled-components/native";

import {
  Container,
  ContentWrapper,
  NotifyButton,
  NotifyButtonLabel,
} from "./noride-pages.styles";

export type NoridePagesProps = {
  header: string;
  subheading: string;
  buttonLabel: string;
  onButtonPress: () => void | Promise<void>;
  testID?: string;
  containerStyle?: StyleProp<ViewStyle>;
  isLoading?: boolean;
  showButton?: boolean;
};

export function NoridePages({
  header,
  subheading,
  buttonLabel,
  onButtonPress,
  testID = "noride-pages",
  containerStyle,
  isLoading = false,
  showButton = true,
}: NoridePagesProps) {
  const theme = useTheme();

  return (
    <Container testID={testID} style={containerStyle}>
      <ContentWrapper testID={`${testID}-content`}>
        <Text
          testID={`${testID}-header`}
          fontSize="22px"
          textAlign="center"
          fontFamily={theme.fonts.semiBold}
          color={theme.colors.title}
        >
          {header}
        </Text>
        <Text
          testID={`${testID}-subheading`}
          fontSize="15px"
          textAlign="center"
          fontFamily={theme.fonts.regular}
          color={theme.colors.tagline}
          style={{ marginTop: 8 }}
        >
          {subheading}
        </Text>
      </ContentWrapper>
      {showButton && (
      <NotifyButton
        testID={`${testID}-button`}
        onPress={onButtonPress}
        disabled={isLoading}
        accessibilityRole="button"
        accessibilityLabel={isLoading ? "Loading" : buttonLabel}
        accessibilityState={{ disabled: isLoading }}
        style={({ pressed }) => ({
          ...(pressed && !isLoading && { opacity: 0.8 }),
          ...(isLoading && { opacity: 0.6 }),
        })}
      >
        <NotifyButtonLabel>
          {isLoading ? "Loading..." : buttonLabel}
        </NotifyButtonLabel>
      </NotifyButton>
      )}
    </Container>
  );
}
