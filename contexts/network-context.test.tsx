import React from "react";
import { Text } from "react-native";
import { render, screen, act } from "@testing-library/react-native";
import NetInfo from "@react-native-community/netinfo";

import { NetworkProvider, useNetwork } from "./network-context";

function TestConsumer() {
  const { isConnected } = useNetwork();
  return (
    <Text testID="network-status">
      {isConnected === null ? "unknown" : isConnected ? "connected" : "offline"}
    </Text>
  );
}

describe("NetworkContext", () => {
  it("provides isConnected to consumers", async () => {
    const mockFetch = jest.mocked(NetInfo.fetch);
    mockFetch.mockResolvedValue({ isConnected: true } as never);

    render(
      <NetworkProvider>
        <TestConsumer />
      </NetworkProvider>
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByTestId("network-status")).toHaveTextContent("connected");
  });

  it("updates when NetInfo reports offline", async () => {
    const mockFetch = jest.mocked(NetInfo.fetch);
    mockFetch.mockResolvedValue({ isConnected: false } as never);

    render(
      <NetworkProvider>
        <TestConsumer />
      </NetworkProvider>
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByTestId("network-status")).toHaveTextContent("offline");
  });
});
