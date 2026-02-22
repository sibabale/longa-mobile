import React from "react";
import { render, screen, fireEvent, act, waitFor } from "@testing-library/react-native";
import { ThemeProvider } from "styled-components/native";

import { Trips } from "./trips";
import { lightTheme } from "@/theme/styled-theme";

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe("Trips", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("renders loading state initially", () => {
    renderWithTheme(<Trips testID="trips" />);
    expect(screen.getByText("Your trips")).toBeOnTheScreen();
    expect(screen.getByTestId("trips-loading")).toBeOnTheScreen();
  });

  it("renders empty state after loading", async () => {
    renderWithTheme(<Trips testID="trips" />);
    act(() => {
      jest.advanceTimersByTime(2500);
    });
    await waitFor(() => {
      expect(screen.getByText("No upcoming trips yet")).toBeOnTheScreen();
    });
    expect(screen.getByText("Book a trip to get started")).toBeOnTheScreen();
    expect(
      screen.getByRole("button", { name: "Book a trip" })
    ).toBeOnTheScreen();
  });

  it("Book a trip button navigates to pickupHref", async () => {
    const expoRouter = require("expo-router");
    renderWithTheme(
      <Trips testID="trips" pickupHref="/(flow)/pickup" />
    );
    act(() => {
      jest.advanceTimersByTime(2500);
    });
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Book a trip" })).toBeOnTheScreen();
    });
    fireEvent.press(screen.getByRole("button", { name: "Book a trip" }));
    expect(expoRouter.useRouter().push).toHaveBeenCalledWith("/(flow)/pickup");
  });
});
