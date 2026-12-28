import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, type StyleProp, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useColors, useThemedStyles } from '@/theme/app-theme';

export type GlassSelectOption<T extends string> = {
  value: T;
  label: string;
};

type GlassSelectDropdownProps<T extends string> = {
  label: string;
  value: T;
  options: readonly T[] | readonly GlassSelectOption<T>[];
  /** When options are plain values, map them to labels. */
  getOptionLabel?: (option: T) => string;
  onChange: (value: T) => void;
  placeholder?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

function normalizeOptions<T extends string>(
  options: readonly T[] | readonly GlassSelectOption<T>[],
  getOptionLabel?: (option: T) => string,
): GlassSelectOption<T>[] {
  return options.map((option) =>
    typeof option === 'string' ? { value: option, label: getOptionLabel?.(option) ?? option } : option,
  );
}

/** Glass-style select: tap the field to open a centered options panel. */
export function GlassSelectDropdown<T extends string>({
  label,
  value,
  options,
  getOptionLabel,
  onChange,
  placeholder = 'Select…',
  disabled = false,
  style,
}: GlassSelectDropdownProps<T>) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().glassSelect;
  const [open, setOpen] = useState(false);

  const normalized = useMemo(() => normalizeOptions(options, getOptionLabel), [options, getOptionLabel]);
  const selected = normalized.find((option) => option.value === value);

  return (
    <View style={[styles.field, style]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled, expanded: open }}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.trigger,
          pressed && !disabled && styles.triggerPressed,
          disabled && styles.triggerDisabled,
        ]}>
        <Text style={[styles.triggerText, !selected && styles.triggerPlaceholder]} numberOfLines={1}>
          {selected?.label ?? placeholder}
        </Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={glass.chevron} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setOpen(false)}
            accessibilityRole="button"
            accessibilityLabel="Dismiss"
          />
          <View style={styles.panel}>
            <Text style={styles.panelTitle} accessibilityRole="header">
              {label}
            </Text>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              style={styles.optionList}
              bounces={false}
              showsVerticalScrollIndicator={false}>
              {normalized.map((option) => {
                const isSelected = option.value === value;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="button"
                    accessibilityLabel={option.label}
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.optionRow,
                      isSelected && styles.optionRowSelected,
                      pressed && styles.optionRowPressed,
                    ]}>
                    <View style={styles.radioOuter}>{isSelected ? <View style={styles.radioInner} /> : null}</View>
                    <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>{option.label}</Text>
                    {isSelected ? <Ionicons name="checkmark" size={18} color={glass.selectedText} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              onPress={() => setOpen(false)}
              style={({ pressed }) => [styles.cancelButton, pressed && styles.optionRowPressed]}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.glassSelect;
  return StyleSheet.create({
    field: {
      marginBottom: 14,
    },
    fieldLabel: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: colors.text.secondary,
      marginBottom: 8,
    },
    trigger: {
      minHeight: 48,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: glass.border,
      backgroundColor: glass.triggerFill,
      paddingHorizontal: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
    triggerPressed: {
      opacity: 0.9,
      backgroundColor: glass.triggerPressedFill,
    },
    triggerDisabled: {
      opacity: 0.5,
    },
    triggerText: {
      flex: 1,
      fontFamily: Typography.semiBold,
      fontSize: 15,
      color: glass.text,
    },
    triggerPlaceholder: {
      color: glass.placeholder,
      fontFamily: Typography.regular,
    },
    backdrop: {
      flex: 1,
      backgroundColor: glass.backdrop,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
    },
    panel: {
      width: '100%',
      maxWidth: 360,
      maxHeight: '70%',
      backgroundColor: glass.panel,
      borderRadius: 20,
      borderWidth: 1.5,
      borderColor: glass.border,
      paddingTop: 16,
      paddingHorizontal: 14,
      paddingBottom: 14,
      zIndex: 1,
      boxShadow: glass.shadow,
    },
    panelTitle: {
      fontFamily: Typography.bold,
      fontSize: 17,
      color: glass.text,
      marginBottom: 12,
      paddingHorizontal: 4,
    },
    optionList: {
      maxHeight: 320,
    },
    optionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 13,
      paddingHorizontal: 12,
      borderRadius: 14,
      marginBottom: 6,
      backgroundColor: glass.optionFill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.optionBorder,
    },
    optionRowSelected: {
      backgroundColor: glass.selectedFill,
      borderColor: glass.selectedBorder,
    },
    optionRowPressed: {
      opacity: 0.88,
    },
    radioOuter: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: glass.radioBorder,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    radioInner: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: glass.radioDot,
    },
    optionText: {
      flex: 1,
      fontFamily: Typography.medium,
      fontSize: 15,
      color: glass.optionText,
    },
    optionTextSelected: {
      fontFamily: Typography.semiBold,
      color: glass.selectedText,
    },
    cancelButton: {
      marginTop: 8,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 44,
      borderRadius: 14,
      backgroundColor: glass.cancelFill,
      borderWidth: 1,
      borderColor: glass.cancelBorder,
    },
    cancelText: {
      fontFamily: Typography.semiBold,
      fontSize: 15,
      color: glass.cancelText,
    },
  });
}
