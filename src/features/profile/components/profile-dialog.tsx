import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type ProfileDialogVariant = 'compact' | 'form' | 'wide';

type ProfileDialogProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  /** `compact` = short choice list, `form` = scrolling form, `wide` = header + scrolling body + footer. */
  variant?: ProfileDialogVariant;
  /** Shown under the title in the `wide` header. */
  subtitle?: string;
  /** Pinned below the scroll area in the `wide` variant. */
  footer?: ReactNode;
  children: ReactNode;
};

/** Centered glass modal used by every Profile sheet (edit, photo, theme, education, experience). */
export function ProfileDialog({
  visible,
  onClose,
  title,
  variant = 'compact',
  subtitle,
  footer,
  children,
}: ProfileDialogProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().profileGlass;

  const titleText = (
    <Text style={styles.title} accessibilityRole="header">
      {title}
    </Text>
  );

  let panel: ReactNode;
  if (variant === 'wide') {
    panel = (
      <View style={[styles.panel, styles.panelScrolling, styles.panelWide]}>
        <View style={styles.wideHeader}>
          <View style={styles.wideHeaderCopy}>
            <Text style={styles.wideTitle} accessibilityRole="header">
              {title}
            </Text>
            {subtitle ? <Text style={styles.wideSubtitle}>{subtitle}</Text> : null}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={onClose}
            style={styles.closeButton}
            hitSlop={8}>
            <Ionicons name="close" size={18} color={glass.iconLight} />
          </Pressable>
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollBody}>
          {children}
        </ScrollView>
        {footer ? <View style={styles.wideFooter}>{footer}</View> : null}
      </View>
    );
  } else if (variant === 'form') {
    panel = (
      <View style={[styles.panel, styles.panelScrolling, styles.panelForm]}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollBody}>
          {titleText}
          {children}
        </ScrollView>
      </View>
    );
  } else {
    panel = (
      <View style={[styles.panel, styles.panelCompact]}>
        {titleText}
        {children}
      </View>
    );
  }

  return (
    <Modal visible={visible} animationType="fade" transparent statusBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
        />
        {panel}
      </KeyboardAvoidingView>
    </Modal>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      width: '100%',
      backgroundColor: glass.modalBackdrop,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 22,
    },
    panel: {
      width: '100%',
      backgroundColor: glass.modalPanel,
      borderRadius: 22,
      borderWidth: 1.5,
      borderColor: glass.border,
      boxShadow: glass.shadowModal,
      zIndex: 1,
    },
    panelCompact: {
      maxWidth: 360,
      padding: 20,
    },
    panelScrolling: {
      overflow: 'hidden',
    },
    panelForm: {
      maxWidth: 380,
      maxHeight: '78%',
    },
    panelWide: {
      maxWidth: 400,
      maxHeight: '88%',
    },
    title: {
      fontFamily: Typography.bold,
      color: glass.textPrimary,
      fontSize: 22,
      marginBottom: 14,
    },
    scrollBody: {
      paddingHorizontal: 18,
      paddingTop: 14,
      paddingBottom: 12,
    },
    wideHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
      paddingHorizontal: 18,
      paddingTop: 16,
      paddingBottom: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: glass.borderSoft,
    },
    wideHeaderCopy: {
      flex: 1,
      minWidth: 0,
    },
    wideTitle: {
      fontFamily: Typography.bold,
      fontSize: 20,
      color: glass.textPrimary,
    },
    wideSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 12.5,
      color: glass.textSubtle,
      marginTop: 3,
      lineHeight: 17,
    },
    closeButton: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: glass.fillChip,
      borderWidth: 1,
      borderColor: glass.borderControl,
    },
    wideFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 18,
      paddingTop: 12,
      paddingBottom: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: glass.borderSoft,
    },
  });
}
