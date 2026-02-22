import {
  BREATHING_CYCLE_MS,
  PRESSED_SCALE,
  SPRING_TOUCH_FEEDBACK,
  SPRING_TRANSITION,
} from "./motion-config";

describe("motion-config", () => {
  describe("SPRING_TOUCH_FEEDBACK", () => {
    it("has stiffness between 200 and 250", () => {
      expect(SPRING_TOUCH_FEEDBACK.stiffness).toBeGreaterThanOrEqual(200);
      expect(SPRING_TOUCH_FEEDBACK.stiffness).toBeLessThanOrEqual(250);
    });

    it("has damping between 15 and 20", () => {
      expect(SPRING_TOUCH_FEEDBACK.damping).toBeGreaterThanOrEqual(15);
      expect(SPRING_TOUCH_FEEDBACK.damping).toBeLessThanOrEqual(20);
    });
  });

  describe("SPRING_TRANSITION", () => {
    it("uses spring config (no duration/linear)", () => {
      expect(SPRING_TRANSITION).toHaveProperty("stiffness");
      expect(SPRING_TRANSITION).toHaveProperty("damping");
    });
  });

  describe("PRESSED_SCALE", () => {
    it("is 0.96 per LONGA-21", () => {
      expect(PRESSED_SCALE).toBe(0.96);
    });
  });

  describe("BREATHING_CYCLE_MS", () => {
    it("is between 2000 and 4000 ms", () => {
      expect(BREATHING_CYCLE_MS).toBeGreaterThanOrEqual(2000);
      expect(BREATHING_CYCLE_MS).toBeLessThanOrEqual(4000);
    });
  });
});
