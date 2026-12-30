import {
    Outfit_400Regular,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_900Black,
    useFonts,
} from '@expo-google-fonts/outfit';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, usePathname, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
import { BackHandler, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AlertModalProvider, DownloadBannerHost } from '@/components/ui';
import { AuthSessionProvider, useAuthSession } from '@/features/auth';
import { usePushNotifications, useUnreadNotificationCount } from '@/features/notifications';
import { ProfileThemeProvider } from '@/features/profile';
import { AppHeaderProvider } from '@/layouts';
import { useAppTheme } from '@/theme/app-theme';

SplashScreen.hideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_900Black,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthSessionProvider>
        <ProfileThemeProvider>
          <AlertModalProvider>
            <RootNavigator />
            <DownloadBannerHost />
          </AlertModalProvider>
        </ProfileThemeProvider>
      </AuthSessionProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator() {
  const { colors, scheme } = useAppTheme();
  const pathname = usePathname();
  const router = useRouter();
  const { user, isReady } = useAuthSession();
  const { count: unreadCount, refresh: refreshUnread } = useUnreadNotificationCount();
  usePushNotifications();

  // Route protection: If session expired or logged out on a protected screen, redirect to login
  useEffect(() => {
    if (!isReady) return;

    const isPublicRoute =
      pathname === '/' ||
      pathname === '/index' ||
      pathname === '/(auth)/login' ||
      pathname === '/login' ||
      pathname === '/(auth)/forgot-password' ||
      pathname === '/forgot-password' ||
      pathname === '/(auth)/privacy-policy' ||
      pathname === '/privacy-policy';

    if (!user && !isPublicRoute) {
      router.replace('/(auth)/login');
    }
  }, [isReady, user, pathname, router]);

  // Android Back Button Handling:
  // When pressing back from any feature/tab, come to Home first.
  // When already on Home, exit the application.
  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const onBackPress = () => {
      // If on auth login or root landing, allow default exit
      if (
        pathname === '/' ||
        pathname === '/index' ||
        pathname === '/(auth)/login' ||
        pathname === '/login'
      ) {
        return false;
      }

      // If on forgot password or privacy policy, return to login
      if (
        pathname === '/(auth)/forgot-password' ||
        pathname === '/forgot-password' ||
        pathname === '/(auth)/privacy-policy' ||
        pathname === '/privacy-policy'
      ) {
        router.replace('/(auth)/login');
        return true;
      }

      // Delete account screen returns to profile
      if (pathname === '/delete-account') {
        router.replace('/profile');
        return true;
      }

      // If user is already on home, exit the application
      if (pathname === '/home') {
        BackHandler.exitApp();
        return true;
      }

      // On any other screen or feature, back button navigates back to Home first
      router.replace('/home');
      return true;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, [pathname, router]);

  const navigationTheme = useMemo(() => {
    const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary.main,
        background: colors.background.canvas,
        card: colors.background.canvas,
        text: colors.text.primary,
        border: colors.border.subtle,
      },
    };
  }, [colors, scheme]);

  return (
    <AppHeaderProvider unreadCount={unreadCount} refreshUnread={refreshUnread}>
      <ThemeProvider value={navigationTheme}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: Platform.OS === 'ios' ? 'default' : 'none',
            gestureEnabled: Platform.OS === 'ios',
            contentStyle: { backgroundColor: colors.background.canvas },
          }}>
          <Stack.Screen name="index" options={{ headerShown: false, animation: 'none' }} />
          <Stack.Screen name="(auth)/login" options={{ headerShown: false, animation: 'none' }} />
          <Stack.Screen name="(auth)/forgot-password" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)/privacy-policy" options={{ headerShown: false }} />
          <Stack.Screen name="home" options={{ headerShown: false, animation: 'none' }} />
          <Stack.Screen name="discover" options={{ headerShown: false, animation: 'none' }} />
          <Stack.Screen name="connect" options={{ headerShown: false, animation: 'none' }} />
          <Stack.Screen name="inbox" options={{ headerShown: false, animation: 'none' }} />
          <Stack.Screen name="profile" options={{ headerShown: false, animation: 'none' }} />
          <Stack.Screen name="delete-account" options={{ headerShown: false }} />
          <Stack.Screen name="marketplace" options={{ headerShown: false }} />
          <Stack.Screen name="sports" options={{ headerShown: false }} />
          <Stack.Screen name="food" options={{ headerShown: false }} />
          <Stack.Screen name="outpass" options={{ headerShown: false }} />
          <Stack.Screen name="projects" options={{ headerShown: false }} />
          <Stack.Screen name="services" options={{ headerShown: false, animation: 'none' }} />
          <Stack.Screen name="notifications" options={{ headerShown: false }} />
          <Stack.Screen name="scan" options={{ headerShown: false }} />
          <Stack.Screen name="buzz" options={{ headerShown: false }} />
          <Stack.Screen name="messages" options={{ headerShown: false }} />
        </Stack>
      </ThemeProvider>
    </AppHeaderProvider>
  );
}
