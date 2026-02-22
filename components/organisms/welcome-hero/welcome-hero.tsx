import { useCallback, useEffect } from "react";
import { useTheme } from "styled-components/native";
import { useWindowDimensions } from "react-native";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { Icon, Text } from "@/components/atoms";

import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  ArrowButton,
  ContentSection,
  ImageSection,
  TitleBlock,
  WelcomeHeroContainer,
} from "./welcome-hero.styles";

import WelcomeImage from "@/components/atoms/images/welcome.svg";

const REVERSE_PX = 16;
const ANTICIPATION_MS = 80;
const EXIT_MS = 350;

export function WelcomeHero() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    translateX.value = 0;
    opacity.value = 1;
  }, [translateX, opacity]);

  const navigate = useCallback(() => {
    router.push("/driver-or-rider");
  }, []);

  const handlePress = useCallback(() => {
    translateX.value = 0;
    opacity.value = 1;
    translateX.value = withSequence(
      withTiming(-REVERSE_PX, { duration: ANTICIPATION_MS }),
      withTiming(width, { duration: EXIT_MS }, () => {
        runOnJS(navigate)();
      }),
    );
    opacity.value = withSequence(
      withTiming(1, { duration: ANTICIPATION_MS }),
      withTiming(0, { duration: EXIT_MS }),
    );
  }, [navigate, opacity, width, translateX]);

  const arrowAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  return (
    <WelcomeHeroContainer testID="welcome-hero">
      <ImageSection>
        <WelcomeImage
          width={width}
          height={400}
          preserveAspectRatio="xMidYMid slice"
        />
      </ImageSection>
      <ContentSection style={{ paddingTop: insets.top + 24 }}>
        <TitleBlock>
          <Text
            fontSize="40px"
            fontFamily={theme.fonts.semiBold}
          >
            Welcome to
          </Text>
          <Text
            fontSize="40px"
            fontFamily={theme.fonts.bold}
            textAlign="center"
          >
            Longa
          </Text>
        </TitleBlock>
        <Text fontSize="17px" textAlign="center">
          Long trips with a companion
        </Text>
        <ArrowButton
          testID="welcome-hero-cta"
          onPress={handlePress}
          accessibilityRole="button"
          accessibilityLabel="Continue to next screen"
        >
          <Animated.View style={arrowAnimatedStyle}>
            <Icon
              name="arrow-forward"
              size={56}
              color={theme.colors.arrow}
            />
          </Animated.View>
        </ArrowButton>
      </ContentSection>
    </WelcomeHeroContainer>
  );
}
