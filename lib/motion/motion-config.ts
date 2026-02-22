import type { WithSpringConfig } from "react-native-reanimated";

/**
 * Spring config for touch feedback (scale 0.96).
 * Response time ~50–100ms, natural settle.
 * Stiffness 200–250, damping 15–20 per LONGA-21.
 */
export const SPRING_TOUCH_FEEDBACK: WithSpringConfig = {
  stiffness: 220,
  damping: 18,
  mass: 0.8,
};

/**
 * Spring config for screen/transition animations.
 * Slightly softer for larger motion.
 */
export const SPRING_TRANSITION: WithSpringConfig = {
  stiffness: 200,
  damping: 20,
  mass: 1,
};

/**
 * Scale value for pressed/touch feedback.
 * 1 → 0.96 → 1 per LONGA-21.
 */
export const PRESSED_SCALE = 0.96;

/**
 * Breathing animation cycle duration (ms).
 * 2–4s cycles per LONGA-21 for loading states.
 */
export const BREATHING_CYCLE_MS = 3000;
