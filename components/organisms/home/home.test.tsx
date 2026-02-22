import React from "react";
import { render, screen, fireEvent } from "@testing-library/react-native";
import { ThemeProvider } from "styled-components/native";

import { Home } from "./home";
import { lightTheme } from "@/theme/styled-theme";

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe("Home", () => {
  it("renders title and search placeholder", () => {
    renderWithTheme(
      <Home
        testID="home"
        title="Longa"
        searchPlaceholder="Where to?"
      />
    );
    expect(screen.getByText("Longa")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Go to Where to?" })).toBeOnTheScreen();
  });

  it("search button navigates to pickupHref when pressed", () => {
    const expoRouter = require("expo-router");
    renderWithTheme(
      <Home
        testID="home"
        pickupHref="/(flow)/pickup"
        searchPlaceholder="Where to?"
      />
    );
    fireEvent.press(screen.getByRole("button", { name: "Go to Where to?" }));
    expect(expoRouter.useRouter().push).toHaveBeenCalledWith("/(flow)/pickup");
  });

  it("renders custom title and placeholder", () => {
    renderWithTheme(
      <Home
        title="My App"
        searchPlaceholder="Search destinations"
      />
    );
    expect(screen.getByText("My App")).toBeOnTheScreen();
    expect(
      screen.getByRole("button", { name: "Go to Search destinations" })
    ).toBeOnTheScreen();
  });
});
