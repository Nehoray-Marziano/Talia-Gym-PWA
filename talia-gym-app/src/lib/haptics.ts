/**
 * Haptic Feedback Utilities
 *
 * Provides native-like haptic feedback for user interactions.
 * Uses the Vibration API when available (mobile devices).
 * Falls back gracefully on desktop.
 */

/**
 * Trigger a light haptic feedback (e.g., button tap)
 */
export function hapticLight() {
  if (typeof window !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate(10); // Very subtle 10ms vibration
  }
}

/**
 * Trigger a medium haptic feedback (e.g., selection change)
 */
export function hapticMedium() {
  if (typeof window !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate(20);
  }
}

/**
 * Trigger a strong haptic feedback (e.g., error or important action)
 */
export function hapticStrong() {
  if (typeof window !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate(50);
  }
}

/**
 * Trigger a success pattern (double tap)
 */
export function hapticSuccess() {
  if (typeof window !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate([10, 30, 10]);
  }
}

/**
 * Trigger an error pattern (triple tap)
 */
export function hapticError() {
  if (typeof window !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate([50, 50, 50]);
  }
}
