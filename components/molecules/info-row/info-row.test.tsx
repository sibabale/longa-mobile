import React from "react";
import { render, screen } from "@testing-library/react-native";
import { ThemeProvider } from "styled-components/native";

import { InfoRow } from "./info-row";
import { lightTheme } from "@/theme/styled-theme";

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe("InfoRow", () => {
  it("renders icon and text", () => {
    renderWithTheme(
      <InfoRow iconName="event" text="Choose your pickup time" />
    );
    expect(screen.getByText("Choose your pickup time")).toBeOnTheScreen();
    expect(screen.getByTestId("info-row-icon")).toBeOnTheScreen();
  });

  it("renders with custom testID", () => {
    renderWithTheme(
      <InfoRow iconName="schedule" text="Extra wait time" testID="trip-info" />
    );
    expect(screen.getByTestId("trip-info")).toBeOnTheScreen();
    expect(screen.getByTestId("trip-info-text")).toBeOnTheScreen();
  });

  it("accepts all iconName variants", () => {
    const { unmount } = renderWithTheme(
      <InfoRow iconName="event" text="Event" />
    );
    unmount();
    renderWithTheme(<InfoRow iconName="schedule" text="Schedule" />);
    expect(screen.getByText("Schedule")).toBeOnTheScreen();
    unmount();
    renderWithTheme(
      <InfoRow iconName="format-list-bulleted" text="List" />
    );
    expect(screen.getByText("List")).toBeOnTheScreen();
  });
});
