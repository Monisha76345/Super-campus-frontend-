import { Ionicons } from '@expo/vector-icons';
import { type ReactNode, useMemo } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { CenteredDialog } from '@/constants/theme';
import { Typography } from '@/constants/fonts';
import { useColors } from '@/theme/app-theme';

const SCRIM_COLOR = 'rgba(0, 0, 0, 0.75)';

type ProjectSubSheetProps = {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
};

/** Bottom sheet shell shared by the project funding, application and people lists. */
export function ProjectSubSheet({ title, subtitle, onClose, children }: ProjectSubSheetProps) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <Modal visible animationType="fade" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.subModalOverlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.subModalSheet}>
          <View style={styles.subModalHeader}>
            <Text style={styles.subModalTitle}>{title}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={Colors.text.primary} />
            </Pressable>
          </View>
          {subtitle ? <Text style={styles.subModalSubtitle}>{subtitle}</Text> : null}
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    subModalOverlay: {
      flex: 1,
      backgroundColor: SCRIM_COLOR,
      justifyContent: 'center',
      paddingHorizontal: CenteredDialog.screenInset,
    },
    subModalSheet: {
      backgroundColor: Colors.campusGlass.dialogFill,
      borderWidth: 1,
      borderColor: Colors.campusGlass.modalBorder,
      boxShadow: Colors.campusGlass.shadowModal,
      borderRadius: 24,
      maxHeight: CenteredDialog.maxHeight,
      padding: 20,
      paddingBottom: 36,
    },
    subModalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    subModalTitle: {
      fontFamily: Typography.bold,
      fontSize: 18,
      fontWeight: '800',
      color: Colors.text.primary,
    },
    subModalSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.secondary,
      marginBottom: 16,
      lineHeight: 18,
    },
  });
}
