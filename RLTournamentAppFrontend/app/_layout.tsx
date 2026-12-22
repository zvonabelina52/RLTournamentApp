import { Saira_400Regular } from '@expo-google-fonts/saira/400Regular';
import { Saira_600SemiBold } from '@expo-google-fonts/saira/600SemiBold';
import { SairaCondensed_600SemiBold } from '@expo-google-fonts/saira-condensed/600SemiBold';
import { SairaCondensed_700Bold } from '@expo-google-fonts/saira-condensed/700Bold';
import { useFonts } from 'expo-font';
import { Slot, SplashScreen } from 'expo-router';
import Head from 'expo-router/head';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Saira_400Regular,
    Saira_600SemiBold,
    SairaCondensed_600SemiBold,
    SairaCondensed_700Bold,
  });
  // On the web the page is already on screen, so don't blank it. Without fonts the app still works.
  const ready = loaded || error !== null || Platform.OS === 'web';

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  return (
    <SafeAreaProvider>
      {Platform.OS === 'web' && (
        <Head>
          <title>Tourney Notifier</title>
        </Head>
      )}
      <StatusBar style="light" />
      <Slot />
    </SafeAreaProvider>
  );
}
