import { StyleSheet, View } from 'react-native';

import { SkeletonBox, SkeletonCircle, SkeletonProvider, SkeletonText } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { useThemedStyles } from '@/theme/app-theme';

const CARD_COUNT = 4;

/** Mirror skeleton for Connect events, clubs, and opportunities cards. */
export function ConnectFeedSkeleton() {
  const styles = useThemedStyles(createStyles);

  return (
    <SkeletonProvider>
      <View style={styles.stack}>
        {Array.from({ length: CARD_COUNT }).map((_, index) => (
          <View key={index} style={styles.card}>
            <View style={styles.topRow}>
              <SkeletonBox width={80} height={22} borderRadius={11} />
              <SkeletonBox width={64} height={14} borderRadius={6} />
            </View>
            <SkeletonBox width="78%" height={17} borderRadius={6} />
            <SkeletonText lines={2} lineHeight={12} gap={6} lastLineWidth="65%" />
            <View style={styles.footer}>
              <SkeletonBox width={110} height={12} borderRadius={5} />
              <SkeletonBox width={84} height={30} borderRadius={15} />
            </View>
          </View>
        ))}
      </View>
    </SkeletonProvider>
  );
}

/** Mirror skeleton for Connect member directory rows. */
export function ConnectDirectorySkeleton() {
  const styles = useThemedStyles(createStyles);

  return (
    <SkeletonProvider>
      <View style={styles.stack}>
        {Array.from({ length: 5 }).map((_, index) => (
          <View key={index} style={styles.memberCard}>
            <SkeletonCircle size={48} />
            <View style={styles.memberInfo}>
              <SkeletonBox width="56%" height={15} borderRadius={6} />
              <SkeletonBox width="74%" height={12} borderRadius={5} />
            </View>
            <SkeletonBox width={78} height={32} borderRadius={16} />
          </View>
        ))}
      </View>
    </SkeletonProvider>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    stack: {
      gap: 12,
      paddingVertical: 6,
    },
    card: {
      backgroundColor: Colors.background.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: Colors.border.card,
      padding: 16,
      gap: 10,
    },
    topRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: 4,
    },
    memberCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: Colors.background.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: Colors.border.card,
      padding: 14,
    },
    memberInfo: {
      flex: 1,
      gap: 7,
    },
  });
}
