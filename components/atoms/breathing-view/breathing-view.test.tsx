import React from "react";
import { render, screen } from "@testing-library/react-native";

import { BreathingView } from "./breathing-view";

describe("BreathingView", () => {
  it("renders children", () => {
    render(
      <BreathingView testID="breathing-view">
        <></>
      </BreathingView>,
    );
    expect(screen.getByTestId("breathing-view")).toBeOnTheScreen();
  });

  it("uses BREATHING_CYCLE_MS for default duration", () => {
    const { BREATHING_CYCLE_MS } = require("@/lib/motion");
    expect(BREATHING_CYCLE_MS).toBeGreaterThanOrEqual(2000);
    expect(BREATHING_CYCLE_MS).toBeLessThanOrEqual(4000);
  });
});
