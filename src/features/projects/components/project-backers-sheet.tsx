import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { ProjectSubSheet } from '@/features/projects/components/project-sub-sheet';
import { useProjectContributions } from '@/features/projects/hooks/use-project-people';
import { useColors } from '@/theme/app-theme';

const LIST_MAX_HEIGHT = 340;
const LOADER_PADDING = 20;
const CURRENCY_LOCALE = 'en-IN';

type ProjectBackersSheetProps = {
  projectId: string;
  onClose: () => void;
};

export function ProjectBackersSheet({ projectId, onClose }: ProjectBackersSheetProps) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const backers = useProjectContributions(projectId);
  const list = backers.data ?? [];

  return (
    <ProjectSubSheet title={`Project Backers (${list.length})`} onClose={onClose}>
      {backers.isLoading ? (
        <ActivityIndicator size="small" color={Colors.primary.accent} style={styles.loader} />
      ) : backers.error ? (
        <Pressable accessibilityRole="button" onPress={backers.refetch}>
          <Text style={styles.emptyListText}>{backers.error} Tap to retry.</Text>
        </Pressable>
      ) : (
        <FlatList
          style={styles.list}
          data={list}
          keyExtractor={(contribution) => contribution.id}
          ListEmptyComponent={<Text style={styles.emptyListText}>No funding contributions yet.</Text>}
          renderItem={({ item }) => (
            <View style={styles.backerRow}>
              <View style={styles.backerIcon}>
                <Ionicons name="wallet-outline" size={18} color={Colors.status.success} />
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.backerNameText}>{item.contributorName}</Text>
                <Text style={styles.backerDetailsText}>
                  {item.fundingType === 'COLLEGE_FUNDING' ? 'College Grant' : 'Crowdfunding'} • Txn: {item.transactionId}
                </Text>
              </View>
              <Text style={styles.backerAmountText}>+₹{item.amount.toLocaleString(CURRENCY_LOCALE)}</Text>
            </View>
          )}
        />
      )}
    </ProjectSubSheet>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    list: {
      maxHeight: LIST_MAX_HEIGHT,
    },
    loader: {
      padding: LOADER_PADDING,
    },
    rowBody: {
      flex: 1,
    },
    backerRow: {
      flexDirection: 'row',
      gap: 12,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border.subtle,
      alignItems: 'center',
    },
    backerIcon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: `${Colors.status.success}20`,
      alignItems: 'center',
      justifyContent: 'center',
    },
    backerNameText: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      color: Colors.text.primary,
    },
    backerDetailsText: {
      fontFamily: Typography.regular,
      fontSize: 11,
      color: Colors.text.tertiary,
    },
    backerAmountText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      fontWeight: '800',
      color: Colors.status.success,
    },
    emptyListText: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.tertiary,
      textAlign: 'center',
      paddingVertical: 24,
    },
  });
}
