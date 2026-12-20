import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type ProfileEntry = {
  id: string;
  title: string;
  subtitle: string;
};

type ProfileEntryListProps = {
  entries: ProfileEntry[];
  emptyText: string;
  /** Noun for accessibility labels, e.g. "education". */
  entryLabel: string;
  onEdit: (id: string) => void;
  onRemove: (id: string) => void;
};

/** Dotted Education / Experience rows with edit and delete icon buttons. */
export function ProfileEntryList({ entries, emptyText, entryLabel, onEdit, onRemove }: ProfileEntryListProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().profileGlass;

  if (!entries.length) {
    return <Text style={styles.emptyText}>{emptyText}</Text>;
  }

  return (
    <View>
      {entries.map((entry, index) => (
        <View key={entry.id} style={[styles.item, index > 0 && styles.divider]}>
          <View style={styles.dot} />
          <View style={styles.copy}>
            <Text style={styles.title}>{entry.title}</Text>
            {entry.subtitle ? <Text style={styles.subtitle}>{entry.subtitle}</Text> : null}
          </View>
          <View style={styles.actions}>
            <Pressable
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${entryLabel}`}
              onPress={() => onEdit(entry.id)}
              style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
              <Ionicons name="pencil" size={15} color={glass.textCaption} />
            </Pressable>
            <Pressable
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${entryLabel}`}
              onPress={() => onRemove(entry.id)}
              style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
              <Ionicons name="trash-outline" size={15} color={glass.iconFaint} />
            </Pressable>
          </View>
        </View>
      ))}
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    item: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 10,
      gap: 8,
    },
    divider: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: glass.hairline,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.primary.light,
      flexShrink: 0,
    },
    copy: {
      flex: 1,
      paddingRight: 8,
      minWidth: 0,
    },
    title: {
      fontFamily: Typography.semiBold,
      fontSize: 14.5,
      color: glass.textPrimary,
    },
    subtitle: {
      fontFamily: Typography.regular,
      fontSize: 12.5,
      color: glass.textSubtle,
      marginTop: 2,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    actionButton: {
      width: 30,
      height: 30,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: glass.fillFaint,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.borderSoft,
    },
    pressed: { opacity: 0.75 },
    emptyText: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: glass.textEmpty,
      marginTop: 2,
      lineHeight: 18,
    },
  });
}
