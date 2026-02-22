import React from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { PressableScale } from "./pressable-scale";

function renderWithTheme(ui: React.ReactElement) {
  return render(ui);
}

describe("PressableScale", () => {
  it("renders children", () => {
    renderWithTheme(
      <PressableScale testID="pressable-scale" onPress={() => {}}>
        <></>
      </PressableScale>,
    );
    expect(screen.getByTestId("pressable-scale")).toBeOnTheScreen();
  });

  it("calls onPress when pressed", () => {
    const onPress = jest.fn();
    renderWithTheme(
      <PressableScale testID="pressable-scale" onPress={onPress}>
        <></>
      </PressableScale>,
    );
    fireEvent.press(screen.getByTestId("pressable-scale"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("uses PRESSED_SCALE 0.96 by default", () => {
    const { PRESSED_SCALE } = require("@/lib/motion");
    expect(PRESSED_SCALE).toBe(0.96);
  });

  it("does not call onPress when disabled", () => {
    const onPress = jest.fn();
    renderWithTheme(
      <PressableScale
        testID="pressable-scale"
        onPress={onPress}
        disabled
      >
        <></>
      </PressableScale>,
    );
    fireEvent.press(screen.getByTestId("pressable-scale"));
    expect(onPress).not.toHaveBeenCalled();
  });
});
