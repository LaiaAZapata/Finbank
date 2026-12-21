import { useEffect, useState } from 'react';
import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/poppins';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RouteLoader } from '@/components/organisms';
import { createRepository } from '@/data';
import { useRouteLoading } from '@/hooks/useRouteLoading';
import { createQueryClient, RepositoryProvider, useSessionStore } from '@/state';
import { ThemeProvider, useTheme } from '@/theme';

void SplashScreen.preventAutoHideAsync();

const { repository } = createRepository();

export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);
  const hydrated = useSessionStore((s) => s.hasHydrated);
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });
  const ready = (fontsLoaded || !!fontError) && hydrated;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <RepositoryProvider repository={repository}>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <ThemedStack />
          </ThemeProvider>
        </QueryClientProvider>
      </RepositoryProvider>
    </SafeAreaProvider>
  );
}

function ThemedStack() {
  const t = useTheme();
  const signedIn = useSessionStore((s) => !!s.profileId);
  const navigating = useRouteLoading();
  return (
    <>
      <StatusBar style={t.scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="accounts/[id]" />
          <Stack.Screen name="transactions/[id]" />
          <Stack.Screen name="transfer/index" options={{ presentation: 'modal' }} />
          <Stack.Screen name="transfer/result" options={{ gestureEnabled: false }} />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="welcome" />
          <Stack.Screen name="unlock" />
          <Stack.Screen name="onboarding/index" />
          <Stack.Screen name="onboarding/sms" />
          <Stack.Screen name="onboarding/pin" />
          <Stack.Screen name="onboarding/biometrics" />
          <Stack.Screen name="onboarding/done" options={{ gestureEnabled: false }} />
        </Stack.Protected>
      </Stack>
      <RouteLoader visible={navigating} />
    </>
  );
}
