import { Text } from "@/components/atoms";
import { useTheme } from "styled-components/native";
import { View } from "react-native";
import styled from "styled-components/native";

const Banner = styled(View)`
  background-color: ${(props) => props.theme.colors.tagline};
  padding: 12px 24px;
  align-items: center;
  justify-content: center;
`;

export function OfflineBanner() {
  const theme = useTheme();

  return (
    <Banner testID="offline-banner">
      <Text
        fontSize="14px"
        fontFamily={theme.fonts.semiBold}
        color="#ffffff"
        textAlign="center"
      >
        You're offline. Check your connection and try again.
      </Text>
    </Banner>
  );
}
