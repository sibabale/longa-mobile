import React from "react";
import { render, screen, fireEvent } from "@testing-library/react-native";
import { ThemeProvider } from "styled-components/native";

import { Terms } from "./terms";
import { lightTheme } from "@/theme/styled-theme";

jest.mock("react-native/Libraries/Linking/Linking", () => ({
  openURL: jest.fn(),
}));

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe("Terms", () => {
  it("renders title and accept button", () => {
    renderWithTheme(
      <Terms testID="terms" screenName="terms" title="We've updated our terms" />
    );
    expect(screen.getByText("We've updated our terms")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Confirm" })).toBeOnTheScreen();
    expect(screen.getByText("Accept Terms")).toBeOnTheScreen();
  });

  it("confirm button is disabled until checkbox is checked", () => {
    renderWithTheme(<Terms testID="terms" screenName="terms" />);
    const confirmButton = screen.getByRole("button", {
      name: "Confirm",
    }) as React.ReactElement<{ accessibilityState?: { disabled?: boolean } }>;
    expect(confirmButton.props.accessibilityState?.disabled).toBe(true);
  });

  it("confirm button enables after checking agreement checkbox", () => {
    renderWithTheme(<Terms testID="terms" screenName="terms" />);
    fireEvent.press(
      screen.getByRole("checkbox", {
        name: /I have reviewed and agree to the Terms of Use/,
      })
    );
    const confirmButton = screen.getByRole("button", {
      name: "Confirm",
    }) as React.ReactElement<{ accessibilityState?: { disabled?: boolean } }>;
    expect(confirmButton.props.accessibilityState?.disabled).toBe(false);
  });

  it("calls onConfirm when confirm pressed after accepting", () => {
    const onConfirm = jest.fn();
    renderWithTheme(
      <Terms testID="terms" screenName="terms" onConfirm={onConfirm} />
    );
    fireEvent.press(
      screen.getByRole("checkbox", {
        name: /I have reviewed and agree to the Terms of Use/,
      })
    );
    fireEvent.press(screen.getByRole("button", { name: "Confirm" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("back button navigates when pressed", () => {
    const expoRouter = require("expo-router");
    renderWithTheme(<Terms testID="terms" screenName="terms" />);
    fireEvent.press(screen.getByRole("button", { name: "Go back" }));
    expect(expoRouter.useRouter().back).toHaveBeenCalled();
  });

  it("renders Terms of Use and Privacy Notice links", () => {
    renderWithTheme(<Terms testID="terms" screenName="terms" />);
    expect(screen.getByRole("link", { name: "Terms of Use" })).toBeOnTheScreen();
    expect(
      screen.getByRole("link", { name: "Privacy Notice" })
    ).toBeOnTheScreen();
  });
});
