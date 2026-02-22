import React from "react";
import { render, screen, fireEvent, act, waitFor } from "@testing-library/react-native";
import { ThemeProvider } from "styled-components/native";

import { RideDetails } from "./ride-details";
import { lightTheme } from "@/theme/styled-theme";

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe("RideDetails", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("renders loading skeleton initially", () => {
    renderWithTheme(
      <RideDetails
        testID="ride-details"
        pickupLocation="Sandton"
        destinationName="Cape Town"
      />
    );
    expect(screen.getByTestId("ride-details-skeleton")).toBeOnTheScreen();
  });

  it("renders confirmation content after loading", async () => {
    renderWithTheme(
      <RideDetails
        testID="ride-details"
        pickupLocation="Sandton"
        destinationName="Cape Town"
        selectedDateTime="2026-03-15T10:00:00.000Z"
        selectedDriver="John M."
      />
    );
    act(() => {
      jest.advanceTimersByTime(3500);
    });
    await waitFor(() => {
      expect(
        screen.getByText(/John M\. will pick you up at Sandton for your trip to Cape Town/)
      ).toBeOnTheScreen();
    });
    expect(screen.getByRole("button", { name: "Done" })).toBeOnTheScreen();
  });

  it("Done button navigates to tabs", async () => {
    const expoRouter = require("expo-router");
    renderWithTheme(
      <RideDetails
        testID="ride-details"
        pickupLocation="A"
        destinationName="B"
      />
    );
    act(() => {
      jest.advanceTimersByTime(3500);
    });
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Done" })).toBeOnTheScreen();
    });
    fireEvent.press(screen.getByRole("button", { name: "Done" }));
    expect(expoRouter.useRouter().replace).toHaveBeenCalledWith("/(flow)/(tabs)");
  });
});
