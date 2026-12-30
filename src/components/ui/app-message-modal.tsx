import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useAppTheme } from '@/theme/app-theme';
import { useColors } from '@/theme/app-theme';

export type AppMessageType = 'error' | 'success' | 'warning' | 'info';

export type AppMessageModalProps = {
  visible: boolean;
  type?: AppMessageType;
  title: string;
  message: string;
  primaryButtonText?: string;
  onPrimaryPress?: () => void;
  secondaryButtonText?: string;
  onSecondaryPress?: () => void;
  onClose?: () => void;
};

export function AppMessageModal({
  visible,
  type = 'info',
  title,
  message,
  primaryButtonText = 'OK',
  onPrimaryPress,
  secondaryButtonText,
  onSecondaryPress,
  onClose,
}: AppMessageModalProps) {
  const { scheme, colors: Colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const styles = createStyles(Colors, isDark);

  const handlePrimary = () => {
    if (onPrimaryPress) {
      onPrimaryPress();
    } else if (onClose) {
      onClose();
    }
  };

  const handleSecondary = () => {
    if (onSecondaryPress) {
      onSecondaryPress();
    } else if (onClose) {
      onClose();
    }
  };

  const getIconConfig = () => {
    switch (type) {
      case 'error':
        return {
          name: 'alert-circle' as const,
          color: '#EF4444',
          bg: 'rgba(239, 68, 68, 0.15)',
          border: 'rgba(239, 68, 68, 0.3)',
        };
      case 'success':
        return {
          name: 'checkmark-circle' as const,
          color: '#10B981',
          bg: 'rgba(16, 185, 129, 0.15)',
          border: 'rgba(16, 185, 129, 0.3)',
        };
      case 'warning':
        return {
          name: 'warning' as const,
          color: '#F59E0B',
          bg: 'rgba(245, 158, 11, 0.15)',
          border: 'rgba(245, 158, 11, 0.3)',
        };
      case 'info':
      default:
        return {
          name: 'information-circle' as const,
          color: '#3B82F6',
          bg: 'rgba(59, 130, 246, 0.15)',
          border: 'rgba(59, 130, 246, 0.3)',
        };
    }
  };

  const iconConfig = getIconConfig();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose || handlePrimary}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* Top Status Icon */}
          <View
            style={[
              styles.iconWrapper,
              { backgroundColor: iconConfig.bg, borderColor: iconConfig.border },
            ]}
          >
            <Ionicons name={iconConfig.name} size={32} color={iconConfig.color} />
          </View>

          {/* Title & Message */}
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          {/* Action Buttons */}
          <View style={styles.buttonRow}>
            {secondaryButtonText && (
              <Pressable
                accessibilityRole="button"
                onPress={handleSecondary}
                style={[styles.btn, styles.secondaryBtn]}
              >
                <Text style={styles.secondaryBtnText}>{secondaryButtonText}</Text>
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              onPress={handlePrimary}
              style={[
                styles.btn,
                styles.primaryBtn,
                type === 'error' && styles.primaryBtnError,
                type === 'success' && styles.primaryBtnSuccess,
              ]}
            >
              <Text style={styles.primaryBtnText}>{primaryButtonText}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function createStyles(_Colors: ColorTokens, isDark: boolean) {
  return StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: isDark ? 'rgba(0, 0, 0, 0.78)' : 'rgba(15, 23, 42, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
      zIndex: 9999,
    },
    card: {
      width: '100%',
      maxWidth: 340,
      backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
      borderRadius: 24,
      paddingHorizontal: 22,
      paddingTop: 24,
      paddingBottom: 20,
      alignItems: 'center',
      borderWidth: isDark ? 1 : 1.5,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#CBD5E1',
      shadowColor: isDark ? '#000' : '#1E293B',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: isDark ? 0.5 : 0.22,
      shadowRadius: 24,
      elevation: 12,
    },
    iconWrapper: {
      width: 60,
      height: 60,
      borderRadius: 30,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1.5,
      marginBottom: 16,
    },
    title: {
      fontFamily: Typography.bold,
      fontSize: 19,
      fontWeight: '700',
      color: isDark ? '#F8FAFC' : '#0F172A',
      textAlign: 'center',
      marginBottom: 8,
    },
    message: {
      fontFamily: Typography.regular,
      fontSize: 14,
      lineHeight: 20,
      color: isDark ? '#94A3B8' : '#475569',
      textAlign: 'center',
      marginBottom: 24,
      paddingHorizontal: 4,
    },
    buttonRow: {
      flexDirection: 'row',
      width: '100%',
      gap: 10,
    },
    btn: {
      flex: 1,
      paddingVertical: 13,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
    },
    primaryBtn: {
      backgroundColor: isDark ? '#2563EB' : '#313491',
    },
    primaryBtnError: {
      backgroundColor: '#DC2626',
    },
    primaryBtnSuccess: {
      backgroundColor: '#10B981',
    },
    primaryBtnText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    secondaryBtn: {
      backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
      borderWidth: 1,
      borderColor: isDark ? '#334155' : '#CBD5E1',
    },
    secondaryBtnText: {
      fontFamily: Typography.medium,
      fontSize: 14,
      fontWeight: '600',
      color: isDark ? '#CBD5E1' : '#0F172A',
    },
  });
}
