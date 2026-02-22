import { Platform } from "react-native";
import { getIdentifierForVendor } from "./device-id";

jest.mock("expo-application", () => ({
  getIosIdForVendorAsync: jest.fn(),
  getAndroidId: jest.fn(),
}));

jest.mock("react-native", () => ({
  Platform: { OS: "ios" },
}));

const Application = require("expo-application");

describe("device-id", () => {
  beforeEach(() => {
    (Platform as { OS: string }).OS = "ios";
  });

  describe("getIdentifierForVendor", () => {
    it("returns iOS vendor ID when available", async () => {
      Application.getIosIdForVendorAsync.mockResolvedValue("ios-vendor-123");

      const result = await getIdentifierForVendor();

      expect(result).toBe("ios-vendor-123");
    });

    it("returns fallback when iOS vendor ID is null", async () => {
      Application.getIosIdForVendorAsync.mockResolvedValue(null);

      const result = await getIdentifierForVendor();

      expect(result).toMatch(/^ios-fallback-\d+-[a-z0-9]+$/);
    });

    it("returns Android ID when Platform is android", async () => {
      (Platform as { OS: string }).OS = "android";
      Application.getAndroidId.mockReturnValue("android-id-456");

      const result = await getIdentifierForVendor();

      expect(result).toBe("android-id-456");
    });

    it("returns web fallback when Platform is not ios or android", async () => {
      (Platform as { OS: string }).OS = "web";

      const result = await getIdentifierForVendor();

      expect(result).toMatch(/^web-\d+-[a-z0-9]+$/);
    });
  });
});
