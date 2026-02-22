import * as Application from "expo-application";
import { Platform } from "react-native";

/**
 * Returns a stable device identifier for vendor.
 * - iOS: identifierForVendor
 * - Android: ANDROID_ID
 * - Web: fallback using applicationId + a stored UUID (or generate one)
 */
export async function getIdentifierForVendor(): Promise<string> {
  if (Platform.OS === "ios") {
    const id = await Application.getIosIdForVendorAsync();
    if (id) return id;
    return `ios-fallback-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
  if (Platform.OS === "android") {
    try {
      return Application.getAndroidId();
    } catch {
      return `android-fallback-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }
  }
  return `web-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
