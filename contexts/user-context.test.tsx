import React from "react";
import { View, Text, Pressable } from "react-native";
import { render, screen, waitFor, act } from "@testing-library/react-native";
import { UserProvider, useUser } from "./user-context";
import * as longaApi from "@/lib/longa-api";
import * as deviceId from "@/lib/device-id";

jest.mock("@/lib/longa-api", () => ({
  createOrGetUser: jest.fn(),
  isLongaApiConfigured: jest.fn(),
}));

jest.mock("@/lib/device-id", () => ({
  getIdentifierForVendor: jest.fn(),
}));

jest.mock("expo-device", () => ({
  modelName: "iPhone",
  manufacturer: "Apple",
}));

function TestConsumer() {
  const { user, identifierForVendor, isLoading, error, refreshUser } = useUser();
  return (
    <View>
      <Text testID="loading">{String(isLoading)}</Text>
      <Text testID="user">{user ? user.id : "null"}</Text>
      <Text testID="identifier">{identifierForVendor ?? "null"}</Text>
      <Text testID="error">{error ?? "null"}</Text>
      <Pressable testID="refresh" onPress={refreshUser} />
    </View>
  );
}

describe("UserContext", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (longaApi.isLongaApiConfigured as jest.Mock).mockReturnValue(true);
    (deviceId.getIdentifierForVendor as jest.Mock).mockResolvedValue(
      "device-123"
    );
    (longaApi.createOrGetUser as jest.Mock).mockResolvedValue({
      id: "u1",
      identifierForVendor: "device-123",
      createdAt: "2026-01-01T00:00:00Z",
    });
  });

  it("provides user and identifier after successful fetch", async () => {
    render(
      <UserProvider>
        <TestConsumer />
      </UserProvider>
    );

    await act(async () => {
      await Promise.resolve();
    });

    await waitFor(
      () => {
        expect(screen.getByTestId("loading")).toHaveTextContent("false");
      },
      { timeout: 3000 }
    );

    expect(screen.getByTestId("user")).toHaveTextContent("u1");
    expect(screen.getByTestId("identifier")).toHaveTextContent("device-123");
    expect(screen.getByTestId("error")).toHaveTextContent("null");
  });

  it("sets error when createOrGetUser fails", async () => {
    (longaApi.createOrGetUser as jest.Mock).mockRejectedValue(
      new Error("Network error")
    );

    render(
      <UserProvider>
        <TestConsumer />
      </UserProvider>
    );

    await act(async () => {
      await Promise.resolve();
    });

    await waitFor(
      () => {
        expect(screen.getByTestId("loading")).toHaveTextContent("false");
      },
      { timeout: 3000 }
    );

    expect(screen.getByTestId("error")).toHaveTextContent("Network error");
    expect(screen.getByTestId("user")).toHaveTextContent("null");
  });

  it("skips fetch when API is not configured", async () => {
    (longaApi.isLongaApiConfigured as jest.Mock).mockReturnValue(false);

    render(
      <UserProvider>
        <TestConsumer />
      </UserProvider>
    );

    await act(async () => {
      await Promise.resolve();
    });

    await waitFor(
      () => {
        expect(screen.getByTestId("loading")).toHaveTextContent("false");
      },
      { timeout: 3000 }
    );

    expect(longaApi.createOrGetUser).not.toHaveBeenCalled();
    expect(screen.getByTestId("user")).toHaveTextContent("null");
  });
});
