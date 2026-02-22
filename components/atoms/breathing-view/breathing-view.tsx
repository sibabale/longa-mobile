import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { BREATHING_CYCLE_MS } from "@/lib/motion";

export type BreathingViewProps = {
  children: React.ReactNode;
  /** Cycle duration in ms (default from motion config). */
  duration?: number;
  /** Min opacity in breathing cycle (default 0.85). */
  minOpacity?: number;
  /** Max opacity in breathing cycle (default 1). */
  maxOpacity?: number;
  testID?: string;
  style?: React.ComponentProps<typeof View>["style"];
};

/**
 * Gentle breathing opacity animation for loading states.
 * 2–4s cycles per LONGA-21 for calm, non-aggressive loading.
 */
export function BreathingView({
  children,
  duration = BREATHING_CYCLE_MS,
  minOpacity = 0.85,
  maxOpacity = 1,
  testID,
  style,
}: BreathingViewProps) {
  const opacity = useSharedValue(maxOpacity);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(minOpacity, {
        duration: duration / 2,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    );
  }, [duration, minOpacity, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      testID={testID}
      style={[styles.container, animatedStyle, style]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {},
});
