import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppLogo } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useAppHeader } from '@/layouts/app-header-context';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type AppStickyHeaderProps = {
  unreadCount?: number;
  showBackButton?: boolean;
  onBackPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
  includeTopInset?: boolean;
  style?: StyleProp<ViewStyle>;
};


const LOGO_ICON_SIZE = 30;
const LOGO_BORDER_RADIUS = 7;
const HEADER_HORIZONTAL_PADDING = 16;

/**
 * Sticky brand header shared across all signed-in screens.
 * Keeps the SuperCampus logo, wordmark, notification bell, and profile action pinned above scrollable content.
 */
export function AppStickyHeader({
  unreadCount,
  showBackButton = false,
  onBackPress,
  onNotificationPress,
  onProfilePress,
  includeTopInset = true,
  style,
}: AppStickyHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const styles = useThemedStyles(createStyles);
  const glass = useColors().campusGlass;
  const headerCtx = useAppHeader();

  const resolvedUnread = unreadCount ?? headerCtx.unreadCount;
  const isHomeRoute = pathname === '/home';
  const isNotificationsRoute = pathname === '/notifications';
  const isProfileRoute = pathname === '/profile';

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
      return;
    }
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/home');
  };

  const handleBrandPress = () => {
    if (!isHomeRoute) {
      router.replace('/home');
    }
  };

  const handleNotifications = () => {
    if (onNotificationPress) {
      onNotificationPress();
      return;
    }
    if (!isNotificationsRoute) {
      router.push('/notifications');
    }
  };

  const handleProfile = () => {
    if (onProfilePress) {
      onProfilePress();
      return;
    }
    if (!isProfileRoute) {
      router.push('/profile');
    }
  };

  const brandContent = (
    <View style={styles.brandRow}>
      <View style={styles.logoBadge}>
        <AppLogo size={LOGO_ICON_SIZE} />
      </View>
      <Text style={styles.brandTitle} numberOfLines={1}>
        SuperCampus
      </Text>
    </View>
  );

  return (
    <View
      style={[
        styles.wrapper,
        { paddingTop: includeTopInset ? Math.max(insets.top, 10) : 6 },
        style,
      ]}>
      <View style={styles.row}>
        <View style={styles.leftCluster}>
          {showBackButton ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={8}
              onPress={handleBack}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
              <Ionicons name="arrow-back" size={18} color={glass.textPrimary} />
            </Pressable>
          ) : null}

          {isHomeRoute ? (
            brandContent
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go to Home"
              hitSlop={6}
              onPress={handleBrandPress}
              style={({ pressed }) => [styles.brandPressable, pressed && styles.pressed]}>
              {brandContent}
            </Pressable>
          )}
        </View>

        <View style={styles.rightCluster}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              resolvedUnread > 0 ? `Notifications, ${resolvedUnread} unread` : 'Notifications'
            }
            hitSlop={8}
            onPress={handleNotifications}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
            <Ionicons
              name={isNotificationsRoute ? 'notifications' : 'notifications-outline'}
              size={18}
              color={isNotificationsRoute ? glass.accent : glass.textPrimary}
            />
            {resolvedUnread > 0 ? <View style={styles.notificationDot} /> : null}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Profile"
            hitSlop={8}
            onPress={handleProfile}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
            <Ionicons
              name={isProfileRoute ? 'person' : 'person-outline'}
              size={17}
              color={isProfileRoute ? glass.accent : glass.textPrimary}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    wrapper: {
      paddingHorizontal: HEADER_HORIZONTAL_PADDING,
      paddingBottom: 8,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: glass.borderSoft,
      zIndex: 20,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      minHeight: 40,
    },
    leftCluster: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexShrink: 0,
    },
    backButton: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: glass.circle,
      borderWidth: 1,
      borderColor: glass.borderSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    brandPressable: {
      flexShrink: 0,
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexShrink: 0,
    },
    logoBadge: {
      width: LOGO_ICON_SIZE,
      height: LOGO_ICON_SIZE,
      borderRadius: LOGO_BORDER_RADIUS,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.border,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
    },
    brandTitle: {
      fontFamily: Typography.bold,
      fontSize: 17.5,
      color: glass.textPrimary,
      letterSpacing: -0.3,
    },
    rightCluster: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 8,
      flexShrink: 0,
    },
    iconButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: glass.circle,
      borderWidth: 1,
      borderColor: glass.borderSoft,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    notificationDot: {
      position: 'absolute',
      top: 7,
      right: 8,
      width: 7.5,
      height: 7.5,
      borderRadius: 4,
      backgroundColor: glass.accent,
      borderWidth: 1.5,
      borderColor: glass.canvas,
    },
    pressed: {
      opacity: 0.75,
      transform: [{ scale: 0.96 }],
    },
  });
}
