import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { CenteredDialog } from '@/constants/theme';
import { Typography } from '@/constants/fonts';
import {
  PROJECT_CATEGORIES,
  SUPPORT_OFFERED_FILTERS,
  SUPPORT_REQUIRED_FILTERS,
} from '@/features/projects/constants/project.constants';
import type { ProjectCategory } from '@/features/projects/types/project.types';
import { useColors } from '@/theme/app-theme';

export type SupportOfferedFilter = keyof typeof SUPPORT_OFFERED_FILTERS;
export type SupportRequiredFilter = keyof typeof SUPPORT_REQUIRED_FILTERS;
export type CategoryFilter = ProjectCategory | 'All';

const CATEGORY_OPTIONS: CategoryFilter[] = ['All', ...PROJECT_CATEGORIES];
const SUPPORT_OFFERED_OPTIONS = Object.keys(SUPPORT_OFFERED_FILTERS) as SupportOfferedFilter[];
const SUPPORT_REQUIRED_OPTIONS = Object.keys(SUPPORT_REQUIRED_FILTERS) as SupportRequiredFilter[];
const FILTER_LIST_MAX_HEIGHT = 420;

type ProjectFiltersSheetProps = {
  visible: boolean;
  category: CategoryFilter;
  supportOffered: SupportOfferedFilter;
  supportRequired: SupportRequiredFilter;
  onCategoryChange: (value: CategoryFilter) => void;
  onSupportOfferedChange: (value: SupportOfferedFilter) => void;
  onSupportRequiredChange: (value: SupportRequiredFilter) => void;
  onReset: () => void;
  onClose: () => void;
};

type OptionGroupProps<T extends string> = {
  title: string;
  options: readonly T[];
  selected: T;
  onSelect: (value: T) => void;
  styles: ReturnType<typeof createStyles>;
};

function OptionGroup<T extends string>({ title, options, selected, onSelect, styles }: OptionGroupProps<T>) {
  return (
    <>
      <Text style={styles.filterSectionTitle}>{title}</Text>
      <View style={styles.filterOptionsGrid}>
        {options.map((option) => {
          const active = selected === option;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[styles.filterOptionChip, active && styles.filterOptionChipActive]}
              onPress={() => onSelect(option)}
            >
              <Text style={[styles.filterOptionText, active && styles.filterOptionTextActive]}>{option}</Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

export function ProjectFiltersSheet({
  visible,
  category,
  supportOffered,
  supportRequired,
  onCategoryChange,
  onSupportOfferedChange,
  onSupportRequiredChange,
  onReset,
  onClose,
}: ProjectFiltersSheetProps) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Search & Filter Projects</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Close filters" onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={Colors.text.primary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: FILTER_LIST_MAX_HEIGHT }}>
            <OptionGroup
              title="Category"
              options={CATEGORY_OPTIONS}
              selected={category}
              onSelect={onCategoryChange}
              styles={styles}
            />
            <OptionGroup
              title="Support Offered"
              options={SUPPORT_OFFERED_OPTIONS}
              selected={supportOffered}
              onSelect={onSupportOfferedChange}
              styles={styles}
            />
            <OptionGroup
              title="Funding & Grants Required"
              options={SUPPORT_REQUIRED_OPTIONS}
              selected={supportRequired}
              onSelect={onSupportRequiredChange}
              styles={styles}
            />
          </ScrollView>

          <View style={styles.modalFooterRow}>
            <Pressable accessibilityRole="button" style={styles.modalResetBtn} onPress={onReset}>
              <Text style={styles.modalResetText}>Reset All</Text>
            </Pressable>
            <Pressable accessibilityRole="button" style={styles.modalApplyBtn} onPress={onClose}>
              <Text style={styles.modalApplyText}>Apply Filters</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      justifyContent: 'center',
      paddingHorizontal: CenteredDialog.screenInset,
    },
    modalSheet: {
      backgroundColor: Colors.campusGlass.dialogFill,
      borderWidth: 1,
      borderColor: Colors.campusGlass.modalBorder,
      boxShadow: Colors.campusGlass.shadowModal,
      borderRadius: 24,
      maxHeight: CenteredDialog.maxHeight,
      padding: 20,
      paddingBottom: 34,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    modalTitle: {
      fontFamily: Typography.bold,
      fontSize: 18,
      fontWeight: '800',
      color: Colors.text.primary,
    },
    filterSectionTitle: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: Colors.text.secondary,
      marginTop: 12,
      marginBottom: 8,
    },
    filterOptionsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    filterOptionChip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 10,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
    },
    filterOptionChipActive: {
      backgroundColor: Colors.primary.accent,
      borderColor: Colors.primary.accent,
    },
    filterOptionText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.text.secondary,
    },
    filterOptionTextActive: {
      fontFamily: Typography.bold,
      color: '#FFFFFF',
      fontWeight: '700',
    },
    modalFooterRow: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 20,
    },
    modalResetBtn: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      borderRadius: 12,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
    },
    modalResetText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: Colors.text.secondary,
    },
    modalApplyBtn: {
      flex: 2,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      borderRadius: 12,
      backgroundColor: Colors.primary.accent,
    },
    modalApplyText: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      fontWeight: '700',
      color: '#FFFFFF',
    },
  });
}
