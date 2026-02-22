import { isPostHogEnabled, isSentryEnabled } from "./analytics-config";

const originalEnv = process.env;

describe("analytics-config", () => {
  afterEach(() => {
    process.env = originalEnv;
  });

  describe("isPostHogEnabled", () => {
    it("returns true when EXPO_PUBLIC_POSTHOG_API_KEY is set", () => {
      process.env.EXPO_PUBLIC_POSTHOG_API_KEY = "phc_abc123";
      jest.resetModules();
      const { isPostHogEnabled: check } = require("./analytics-config");
      expect(check()).toBe(true);
    });

    it("returns false when EXPO_PUBLIC_POSTHOG_API_KEY is empty", () => {
      process.env.EXPO_PUBLIC_POSTHOG_API_KEY = "";
      jest.resetModules();
      const { isPostHogEnabled: check } = require("./analytics-config");
      expect(check()).toBe(false);
    });
  });

  describe("isSentryEnabled", () => {
    it("returns true when EXPO_PUBLIC_SENTRY_DSN is set", () => {
      process.env.EXPO_PUBLIC_SENTRY_DSN = "https://key@sentry.io/1";
      jest.resetModules();
      const { isSentryEnabled: check } = require("./analytics-config");
      expect(check()).toBe(true);
    });

    it("returns false when EXPO_PUBLIC_SENTRY_DSN is empty", () => {
      process.env.EXPO_PUBLIC_SENTRY_DSN = "";
      jest.resetModules();
      const { isSentryEnabled: check } = require("./analytics-config");
      expect(check()).toBe(false);
    });
  });
});
