import { StyleSheet, View } from 'react-native';

import { SkeletonBox, SkeletonCircle, SkeletonProvider, SkeletonText } from '@/components/ui';
import { ColorTokens } from '@/constants/colors';
import { useThemedStyles } from '@/theme/app-theme';

const SKELETON_ROW_COUNT = 6;

/** Mirror skeleton matching `NotificationRow` and its unread-header bar. */
export function NotificationsSkeleton() {
  const styles = useThemedStyles(createStyles);

  return (
    <SkeletonProvider>
      <View style={styles.headerRow}>
        <SkeletonBox width={72} height={22} borderRadius={10} />
        <SkeletonBox width={undefined} height={36} borderRadius={18} style={styles.markAllFill} />
      </View>

      {Array.from({ length: SKELETON_ROW_COUNT }).map((_, index) => (
        <View key={index} style={styles.card}>
          <View style={styles.row}>
            <SkeletonCircle size={44} />
            <View style={styles.copy}>
              <SkeletonBox width="62%" height={15} borderRadius={6} style={styles.titleGap} />
              <SkeletonText lines={2} lineHeight={11} gap={5} lastLineWidth="78%" style={styles.detailGap} />
              <SkeletonBox width="38%" height={11} borderRadius={5} />
            </View>
          </View>
        </View>
      ))}
    </SkeletonProvider>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      marginBottom: 10,
    },
    markAllFill: {
      flex: 1,
    },
    card: {
      backgroundColor: Colors.background.surface,
      borderRadius: 18,
      borderWidth: 1.2,
      borderColor: Colors.border.card,
      padding: 14,
      marginBottom: 10,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    copy: {
      flex: 1,
    },
    titleGap: {
      marginBottom: 6,
    },
    detailGap: {
      marginBottom: 6,
    },
  });
}
