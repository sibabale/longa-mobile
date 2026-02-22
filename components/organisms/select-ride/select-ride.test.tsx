import React from "react";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react-native";
import { ThemeProvider } from "styled-components/native";
import * as Notifications from "expo-notifications";

import { SelectRide } from "./select-ride";
import { lightTheme } from "@/theme/styled-theme";

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe("SelectRide", () => {
  beforeEach(async () => {
    jest
      .spyOn(Notifications, "getPermissionsAsync")
      .mockResolvedValue({ status: "granted", expires: "never" } as never);
  });

  describe("Notify me double-tap guard", () => {
    it("calls onNotifyMe only once when button is pressed multiple times while loading", async () => {
      let resolveNotifyMe: () => void;
      const notifyMePromise = new Promise<void>((r) => {
        resolveNotifyMe = r;
      });
      const onNotifyMe = jest.fn().mockReturnValue(notifyMePromise);

      jest
        .spyOn(Notifications, "requestPermissionsAsync")
        .mockResolvedValue({ status: "granted", expires: "never" } as never);

      renderWithTheme(
        <SelectRide
          testID="select-ride"
          screenName="select_ride"
          isLoading={false}
          items={[]}
          onNotifyMe={onNotifyMe}
        />
      );
      await waitFor(() => {
        expect(screen.getByTestId("select-ride")).toBeOnTheScreen();
      });

      const button = screen.getByRole("button", { name: "Notify me" });

      fireEvent.press(button);

      await waitFor(() => {
        expect(screen.getByRole("button", { name: "Loading" })).toBeOnTheScreen();
      });

      fireEvent.press(button);

      expect(onNotifyMe).toHaveBeenCalledTimes(1);

      resolveNotifyMe!();
    });

    it("button is disabled while notify is loading", async () => {
      const onNotifyMe = jest.fn().mockReturnValue(new Promise(() => {}));

      jest
        .spyOn(Notifications, "requestPermissionsAsync")
        .mockResolvedValue({ status: "granted", expires: "never" } as never);

      renderWithTheme(
        <SelectRide
          testID="select-ride"
          screenName="select_ride"
          isLoading={false}
          items={[]}
          onNotifyMe={onNotifyMe}
        />
      );
      await waitFor(() => {
        expect(screen.getByTestId("select-ride")).toBeOnTheScreen();
      });

      fireEvent.press(screen.getByRole("button", { name: "Notify me" }));

      await waitFor(() => {
        const loadingButton = screen.getByRole("button", { name: "Loading" });
        expect(loadingButton.props.accessibilityState?.disabled).toBe(true);
      });
    });
  });
});
