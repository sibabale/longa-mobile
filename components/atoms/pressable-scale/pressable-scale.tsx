import type { ComponentProps, ReactNode } from "react";
import { useEffect } from "react";
import type { GestureResponderEvent } from "react-native";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import {
  PRESSED_SCALE,
  SPRING_TOUCH_FEEDBACK,
} from "@/lib/motion";

const DISABLED_OPACITY = 0.5;
const DISABLED_TRANSITION_MS = 250;

export type PressableScaleProps = Omit<
  ComponentProps<typeof Pressable>,
  "children"
> & {
  children: ReactNode;
  /** Optional test ID for motion component tests. */
  testID?: string;
  /** Scale when pressed (default 0.96 per LONGA-21). */
  scale?: number;
  /** Disabled elements do not scale. */
  disabled?: boolean;
};

export function PressableScale({
  children,
  testID,
  scale: scaleProp = PRESSED_SCALE,
  disabled = false,
  onPressIn,
  onPressOut,
  style,
  ...pressableProps
}: PressableScaleProps) {
  const pressed = useSharedValue(0);
  const enabledProgress = useSharedValue(disabled ? 0 : 1);

  useEffect(() => {
    enabledProgress.value = withTiming(disabled ? 0 : 1, {
      duration: DISABLED_TRANSITION_MS,
    });
  }, [disabled, enabledProgress]);

  const animatedStyle = useAnimatedStyle(() => {
    const scale = pressed.value ? scaleProp : 1;
    const opacity = interpolate(
      enabledProgress.value,
      [0, 1],
      [DISABLED_OPACITY, 1],
    );
    return {
      transform: [
        { scale: withSpring(scale, SPRING_TOUCH_FEEDBACK) },
      ],
      opacity,
    };
  });

  const handlePressIn: (e: GestureResponderEvent) => void = (e) => {
    if (!disabled) pressed.value = 1;
    onPressIn?.(e);
  };

  const handlePressOut: (e: GestureResponderEvent) => void = (e) => {
    pressed.value = 0;
    onPressOut?.(e);
  };

  return (
    <Pressable
      testID={testID}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.wrapper, style]}
      disabled={disabled}
      {...pressableProps}
    >
      <Animated.View style={[styles.inner, animatedStyle]}>
        {children as ReactNode}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {},
  inner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
  },
});
