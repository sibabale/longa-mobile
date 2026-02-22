import React from "react";
import { render, screen } from "@testing-library/react-native";
import { ThemeProvider } from "styled-components/native";

import { OfflineBanner } from "./offline-banner";
import { lightTheme } from "@/theme/styled-theme";

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe("OfflineBanner", () => {
  it("renders offline message", () => {
    renderWithTheme(<OfflineBanner />);
    expect(
      screen.getByText("You're offline. Check your connection and try again.")
    ).toBeOnTheScreen();
  });

  it("has stable testID", () => {
    renderWithTheme(<OfflineBanner />);
    expect(screen.getByTestId("offline-banner")).toBeOnTheScreen();
  });
});
