/**
 * Runtime configuration from EXPO_PUBLIC_* variables (inlined by Expo at build time).
 *
 * EXPO_PUBLIC_API_URL  JSON Server base URL, e.g. http://192.168.1.20:3001. When empty the
 *                      app uses the bundled mocks in memory (no server needed).
 * EXPO_PUBLIC_FAIL_RATE  0-1 chance that a read fails, to try the error states (local mode).
 */
export const config = {
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? '',
  failureRate: Number(process.env.EXPO_PUBLIC_FAIL_RATE ?? 0) || 0,
};
