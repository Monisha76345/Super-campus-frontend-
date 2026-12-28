import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { SlideInUp, SlideOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { showGlobalAlert } from '@/components/ui/alert-modal-provider';
import { type ColorTokens, withAlpha } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import {
  type DownloadBannerState,
  hideDownloadBanner,
  subscribeDownloadBanner,
} from '@/lib/files/download-banner-store';
import { openLocalDocument } from '@/lib/files/open-document';
import { useColors, useThemedStyles } from '@/theme/app-theme';

const ICON_SIZE = 20;
const CLOSE_ICON_SIZE = 18;
const ICON_TINT_ALPHA = 0.14;
const BANNER_TOP_GAP = 8;
const CLOSE_HIT_SLOP = 10;

/** Top-of-screen download progress, then "tap to open". Mount once per native window (root and each `Modal`). */
export function DownloadBannerHost() {
  const Colors = useColors();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const [banner, setBanner] = useState<DownloadBannerState | null>(null);

  useEffect(() => subscribeDownloadBanner(setBanner), []);

  if (!banner) return null;

  const isComplete = banner.variant === 'complete';
  const accent = isComplete ? Colors.status.success : Colors.primary.main;
  const progressLabel = banner.percent === null ? 'Downloading…' : `Downloading… ${banner.percent}%`;

  const handleOpen = async () => {
    if (!banner.fileUri || !banner.mimeType) return;
    try {
      await openLocalDocument(banner.fileUri, banner.mimeType, { dialogTitle: banner.fileName });
      hideDownloadBanner();
    } catch (err) {
      console.error('[download-banner] Could not open the downloaded file', err);
      showGlobalAlert('Could Not Open File', 'No app on this device can open this file.', 'error');
    }
  };

  return (
    <Animated.View
      entering={SlideInUp}
      exiting={SlideOutUp}
      pointerEvents="box-none"
      style={[styles.host, { paddingTop: insets.top + BANNER_TOP_GAP }]}>
      <Pressable
        onPress={handleOpen}
        disabled={!isComplete}
        accessibilityRole={isComplete ? 'button' : 'progressbar'}
        accessibilityLabel={isComplete ? `Open ${banner.fileName}` : progressLabel}
        style={({ pressed }) => [styles.card, isComplete && pressed && styles.cardPressed]}>
        <View style={[styles.iconWrap, { backgroundColor: withAlpha(accent, ICON_TINT_ALPHA) }]}>
          {isComplete ? (
            <Ionicons name="checkmark-circle" size={ICON_SIZE} color={accent} />
          ) : (
            <ActivityIndicator size="small" color={accent} />
          )}
        </View>

        <View style={styles.textWrap}>
          <Text style={styles.title} numberOfLines={1}>
            {isComplete ? 'Download completed' : progressLabel}
          </Text>
          <Text style={styles.body} numberOfLines={1}>
            {banner.fileName}
          </Text>
          {isComplete ? (
            <Text style={[styles.hint, { color: accent }]}>Tap to open</Text>
          ) : (
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${banner.percent ?? 0}%`, backgroundColor: accent }]} />
            </View>
          )}
        </View>

        <Pressable
          onPress={hideDownloadBanner}
          hitSlop={CLOSE_HIT_SLOP}
          accessibilityRole="button"
          accessibilityLabel="Dismiss download banner"
          style={styles.closeButton}>
          <Ionicons name="close" size={CLOSE_ICON_SIZE} color={Colors.text.secondary} />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    host: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10000,
      elevation: 10000,
      paddingHorizontal: 12,
    },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: Colors.background.elevated,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      paddingVertical: 12,
      paddingHorizontal: 14,
      boxShadow: Colors.profileGlass.shadowModal,
    },
    cardPressed: {
      opacity: 0.92,
    },
    iconWrap: {
      width: 40,
      height: 40,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textWrap: {
      flex: 1,
      minWidth: 0,
    },
    title: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: Colors.text.primary,
    },
    body: {
      marginTop: 2,
      fontFamily: Typography.semiBold,
      fontSize: 12,
      color: Colors.text.secondary,
    },
    hint: {
      marginTop: 3,
      fontFamily: Typography.medium,
      fontSize: 11,
    },
    track: {
      marginTop: 8,
      height: 4,
      borderRadius: 2,
      overflow: 'hidden',
      backgroundColor: Colors.border.subtle,
    },
    fill: {
      height: '100%',
      borderRadius: 2,
    },
    closeButton: {
      padding: 4,
    },
  });
}
