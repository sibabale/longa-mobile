import React from "react";
import { render, screen, fireEvent } from "@testing-library/react-native";
import { ThemeProvider } from "styled-components/native";

import { DateTimePick } from "./datetime-pick";
import { lightTheme } from "@/theme/styled-theme";

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

const fixedDate = new Date("2026-03-15T10:00:00.000Z");

describe("DateTimePick", () => {
  it("renders title, date and time display, and confirm button", () => {
    renderWithTheme(
      <DateTimePick
        testID="datetime-pick"
        screenName="datetime"
        title="When do you want to go?"
        defaultDate={fixedDate}
      />
    );
    expect(screen.getByText("When do you want to go?")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: /Date:/ })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: /Time:/ })).toBeOnTheScreen();
    expect(
      screen.getByRole("button", { name: "Confirm" })
    ).toBeOnTheScreen();
  });

  it("renders subtitle when provided", () => {
    renderWithTheme(
      <DateTimePick
        testID="datetime-pick"
        screenName="datetime"
        title="Title"
        subtitle="Pick a time for your trip"
        defaultDate={fixedDate}
      />
    );
    expect(screen.getByText("Pick a time for your trip")).toBeOnTheScreen();
  });

  it("back button navigates when pressed", () => {
    const expoRouter = require("expo-router");
    renderWithTheme(
      <DateTimePick
        testID="datetime-pick"
        screenName="datetime"
        title="Title"
        defaultDate={fixedDate}
      />
    );
    fireEvent.press(screen.getByRole("button", { name: "Go back" }));
    expect(expoRouter.useRouter().back).toHaveBeenCalled();
  });

  it("shows validation error and blocks navigation when validateBeforeNavigate returns error", () => {
    renderWithTheme(
      <DateTimePick
        testID="datetime-pick"
        screenName="datetime"
        title="Title"
        defaultDate={fixedDate}
        primaryActionHref="/(flow)/select-ride"
        primaryActionGetParams={(d) => ({ selectedDateTime: d.toISOString() })}
        validateBeforeNavigate={() => "Departure must be in the future"}
      />
    );
    fireEvent.press(screen.getByRole("button", { name: "Confirm" }));
    expect(
      screen.getByText("Departure must be in the future")
    ).toBeOnTheScreen();
  });

  it("navigates when confirm pressed and validation passes", () => {
    const expoRouter = require("expo-router");
    renderWithTheme(
      <DateTimePick
        testID="datetime-pick"
        screenName="datetime"
        title="Title"
        defaultDate={fixedDate}
        primaryActionHref="/(flow)/select-ride"
        primaryActionGetParams={(d) => ({ selectedDateTime: d.toISOString() })}
      />
    );
    fireEvent.press(screen.getByRole("button", { name: "Confirm" }));
    expect(expoRouter.useRouter().push).toHaveBeenCalledWith(
      expect.objectContaining({
        pathname: "/(flow)/select-ride",
        params: { selectedDateTime: "2026-03-15T10:00:00.000Z" },
      })
    );
  });

  it("renders See terms link", () => {
    renderWithTheme(
      <DateTimePick
        testID="datetime-pick"
        screenName="datetime"
        title="Title"
        defaultDate={fixedDate}
      />
    );
    expect(screen.getByRole("link", { name: "See terms" })).toBeOnTheScreen();
  });
});
