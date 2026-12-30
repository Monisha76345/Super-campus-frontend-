import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import type { DimensionValue } from 'react-native';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { FEED_GLASS } from '@/features/community/constants/feed-glass.constants';
import type { FeedIconName } from '@/features/community/types/community.types';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type FeedGlassDialogProps = {
  visible: boolean;
  onClose: () => void;
  /** Header is hidden when no title is given (the child renders its own). */
  title?: string;
  subtitle?: string;
  icon?: FeedIconName;
  /** Fixed panel height share, for dialogs whose body scrolls (e.g. a list). */
  height?: DimensionValue;
  /** Render inside a native Modal so nested dialogs center over the full screen. */
  useModal?: boolean;
  children: ReactNode;
};

/** Centered frosted-glass dialog used by the Discover feed (composer, submissions, media picker). */
export function FeedGlassDialog({ visible, onClose, title, subtitle, icon, height, useModal = false, children }: FeedGlassDialogProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().campusGlass;

  if (!visible) return null;

  const dialogBody = (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Dismiss"
      />
      <View style={[styles.panel, height ? { height } : null]}>
        <LinearGradient colors={glass.modalGradient} style={StyleSheet.absoluteFill} pointerEvents="none" />
        {title ? (
          <View style={styles.header}>
            {icon ? (
              <View style={styles.iconTile}>
                <Ionicons name={icon} size={18} color={glass.iconTint} />
              </View>
            ) : null}
            <View style={styles.headerCopy}>
              <Text style={styles.title} accessibilityRole="header">
                {title}
              </Text>
              {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              hitSlop={8}
              style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}>
              <Ionicons name="close" size={18} color={glass.textSecondary} />
            </Pressable>
          </View>
        ) : null}
        {children}
      </View>
    </KeyboardAvoidingView>
  );

  if (useModal) {
    return (
      <Modal visible={visible} transparent statusBarTranslucent animationType="fade" onRequestClose={onClose}>
        {dialogBody}
      </Modal>
    );
  }

  return (
    <View style={[StyleSheet.absoluteFill, styles.portalRoot]}>
      {dialogBody}
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    portalRoot: {
      zIndex: 1000,
      elevation: 20,
    },
    backdrop: {
      flex: 1,
      backgroundColor: glass.modalBackdrop,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 18,
    },
    panel: {
      width: '100%',
      maxWidth: FEED_GLASS.dialogMaxWidth,
      maxHeight: '86%',
      borderRadius: FEED_GLASS.dialogRadius,
      borderWidth: 1,
      borderColor: glass.modalBorder,
      overflow: 'hidden',
      boxShadow: glass.shadowModal,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 18,
      paddingTop: 18,
      paddingBottom: 14,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: glass.borderSoft,
    },
    iconTile: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: glass.iconTileFill,
      borderWidth: 1,
      borderColor: glass.iconTileBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerCopy: {
      flex: 1,
      minWidth: 0,
    },
    title: {
      fontFamily: Typography.bold,
      fontSize: 18,
      color: glass.textPrimary,
    },
    subtitle: {
      fontFamily: Typography.regular,
      fontSize: 12.5,
      color: glass.textSecondary,
      marginTop: 2,
    },
    closeButton: {
      width: FEED_GLASS.closeBtnSize,
      height: FEED_GLASS.closeBtnSize,
      borderRadius: FEED_GLASS.closeBtnSize / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: glass.chipFill,
      borderWidth: 1,
      borderColor: glass.borderSoft,
    },
    pressed: {
      opacity: 0.7,
    },
  });
}
