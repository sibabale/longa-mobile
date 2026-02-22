import {
  isDepartureInFuture,
  isDepartureWithin30Days,
  getDepartureValidationError,
  DEPARTURE_MUST_BE_FUTURE_MESSAGE,
  DEPARTURE_MAX_30_DAYS_MESSAGE,
} from "./datetime-utils";

describe("datetime-utils", () => {
  describe("isDepartureInFuture", () => {
    it("returns false for dates in the past", () => {
      const past = new Date(Date.now() - 24 * 60 * 60 * 1000);
      expect(isDepartureInFuture(past)).toBe(false);
      expect(isDepartureInFuture(past.toISOString())).toBe(false);
    });

    it("returns false for date 30 seconds from now (within buffer)", () => {
      const soon = new Date(Date.now() + 30 * 1000);
      expect(isDepartureInFuture(soon)).toBe(false);
    });

    it("returns true for date more than 60 seconds in the future", () => {
      const future = new Date(Date.now() + 2 * 60 * 60 * 1000);
      expect(isDepartureInFuture(future)).toBe(true);
      expect(isDepartureInFuture(future.toISOString())).toBe(true);
    });
  });

  describe("isDepartureWithin30Days", () => {
    it("returns true for date within 30 days", () => {
      const inRange = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
      expect(isDepartureWithin30Days(inRange)).toBe(true);
    });

    it("returns false for date more than 30 days away", () => {
      const outOfRange = new Date(Date.now() + 31 * 24 * 60 * 60 * 1000);
      expect(isDepartureWithin30Days(outOfRange)).toBe(false);
    });
  });

  describe("getDepartureValidationError", () => {
    it("returns error for past date", () => {
      const past = new Date(Date.now() - 24 * 60 * 60 * 1000);
      expect(getDepartureValidationError(past)).toBe(DEPARTURE_MUST_BE_FUTURE_MESSAGE);
    });

    it("returns error for date more than 30 days away", () => {
      const outOfRange = new Date(Date.now() + 31 * 24 * 60 * 60 * 1000);
      expect(getDepartureValidationError(outOfRange)).toBe(DEPARTURE_MAX_30_DAYS_MESSAGE);
    });

    it("returns null for valid date within 30 days", () => {
      const valid = new Date(Date.now() + 2 * 60 * 60 * 1000);
      expect(getDepartureValidationError(valid)).toBeNull();
    });
  });

  it("DEPARTURE_MUST_BE_FUTURE_MESSAGE is defined", () => {
    expect(DEPARTURE_MUST_BE_FUTURE_MESSAGE).toBe(
      "Departure time must be in the future.",
    );
  });

  it("DEPARTURE_MAX_30_DAYS_MESSAGE is defined", () => {
    expect(DEPARTURE_MAX_30_DAYS_MESSAGE).toBe(
      "Departure time must be within 30 days from now.",
    );
  });
});
