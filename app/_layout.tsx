import {
  Jost_400Regular,
  Jost_600SemiBold,
  Jost_700Bold,
} from "@expo-google-fonts/jost";
import { useFonts } from "@expo-google-fonts/jost/useFonts";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";
import { View } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { ThemeProvider as StyledThemeProvider } from "styled-components/native";

import { NetworkProvider, useNetwork } from "@/contexts/network-context";
import { UserCountryProvider } from "@/contexts/user-country-context";
import { UserProvider } from "@/contexts/user-context";
import { OfflineBanner } from "@/components/atoms/offline-banner/offline-banner";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { PostHogProviderWrapper } from "@/lib/posthog-provider";
import { initSentry } from "@/lib/sentry";
import { Colors } from "@/constants/theme";
import { darkTheme, lightTheme } from "@/theme/styled-theme";

initSentry();
SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  anchor: "(flow)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [fontsLoaded] = useFonts({
    Jost_400Regular,
    Jost_600SemiBold,
    Jost_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  const styledTheme = colorScheme === "dark" ? darkTheme : lightTheme;

  return (
    <SafeAreaProvider>
      <NetworkProvider>
        <UserCountryProvider>
          <UserProvider>
            <PostHogProviderWrapper>
              <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
                <StyledThemeProvider theme={styledTheme}>
                  <View style={{ flex: 1 }}>
                    <Stack screenOptions={{ headerShown: false }}>
                      <Stack.Screen name="(flow)" />
                    </Stack>
                    <OfflineBannerWrapper />
                  </View>
                  <StatusBar style="auto" />
                </StyledThemeProvider>
              </ThemeProvider>
            </PostHogProviderWrapper>
          </UserProvider>
        </UserCountryProvider>
      </NetworkProvider>
    </SafeAreaProvider>
  );
}

function OfflineBannerWrapper() {
  const { isConnected } = useNetwork();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const statusBarBg =
    colorScheme === "dark" ? Colors.dark.background : Colors.light.background;

  if (isConnected !== false) return null;
  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        paddingTop: insets.top,
        backgroundColor: statusBarBg,
      }}
    >
      <OfflineBanner />
    </View>
  );
}
