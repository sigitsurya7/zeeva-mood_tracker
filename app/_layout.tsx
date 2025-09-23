import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAppStore } from "@/store/useAppStore";
import { initDb } from "@/utils/db";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { isUnlocked, setUnlocked } from "@/utils/pinLock";
import { Text, View } from "react-native";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isOnboarded = useAppStore((s) => s.isOnboarded);
  const [ready, setReady] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const bootstrap = async () => {
      const db = await initDb();
      console.log("DB ready:", db.databasePath);

      await useAppStore.getState().loadProfile();
      // Reset session-unlocked flag at app start
      await setUnlocked(false);
      setReady(true);
    };

    bootstrap();
  }, []);

  useEffect(() => {
    if (ready && !isOnboarded) {
      console.log("➡️ Navigate to onboarding...");
      router.replace("/onboarding/welcome");
      return;
    }

    // Gate with PIN if profile has a PIN and not yet unlocked this session
    const maybeGate = async () => {
      if (!ready) return;
      const p = useAppStore.getState().profile;
      if (p?.pin) {
        const unlocked = await isUnlocked();
        if (!unlocked) {
          router.replace("/pin-lock");
        }
      }
    };
    maybeGate();
  }, [ready, isOnboarded]);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ headerShown: false, presentation: "modal", title: "Modal" }} />
        <Stack.Screen name="settings" options={{ headerShown: false, presentation: "modal", title: "Pengaturan" }} />

        <Stack.Screen name="journal/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="pin-lock" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding/welcome" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding/profile" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding/pin" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding/notification" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
