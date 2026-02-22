import { parseErrorResponse, toUserFriendlyError } from "./error-utils";

describe("error-utils", () => {
  describe("toUserFriendlyError", () => {
    it("maps timeout errors to user-friendly message", () => {
      expect(toUserFriendlyError(new Error("Request timeout"))).toMatchObject({
        message: "Request took too long. Please try again.",
      });
    });

    it("maps AbortError to user-friendly message", () => {
      const err = new Error("Request took too long. Please try again.");
      expect(toUserFriendlyError(err)).toMatchObject({
        message: "Request took too long. Please try again.",
      });
    });

    it("maps network/fetch failed to connection message", () => {
      expect(toUserFriendlyError(new Error("Failed to fetch"))).toMatchObject({
        message: "Check your connection and try again.",
      });
    });

    it("maps projectId to push notification message", () => {
      expect(toUserFriendlyError(new Error("projectId is required"))).toMatchObject({
        message: "Push notifications need setup. Please try again later.",
      });
    });

    it("returns default message for unknown errors", () => {
      expect(toUserFriendlyError(new Error("Something obscure"))).toMatchObject({
        message: "Something went wrong. Please try again later.",
      });
    });
  });

  describe("parseErrorResponse", () => {
    it("parses valid ErrorResponse JSON", () => {
      const body = JSON.stringify({
        status: 400,
        message: "Bad request",
        error: "Validation failed",
      });
      expect(parseErrorResponse(body)).toEqual({
        status: 400,
        message: "Bad request",
        error: "Validation failed",
      });
    });

    it("returns null for invalid JSON", () => {
      expect(parseErrorResponse("not json")).toBeNull();
    });

    it("returns null for non-object parsed value", () => {
      expect(parseErrorResponse('"string"')).toBeNull();
    });
  });
});
