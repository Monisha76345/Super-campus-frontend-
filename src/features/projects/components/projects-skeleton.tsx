import { StyleSheet, View } from 'react-native';

import { SkeletonBox, SkeletonCircle, SkeletonProvider, SkeletonText } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { useThemedStyles } from '@/theme/app-theme';

const SKELETON_CARD_COUNT = 3;

/** Mirror skeleton matching the `ProjectCard` list layout during initial API fetch. */
export function ProjectsSkeleton() {
  const styles = useThemedStyles(createStyles);

  return (
    <SkeletonProvider>
      <View style={styles.stack}>
        {Array.from({ length: SKELETON_CARD_COUNT }).map((_, index) => (
          <View key={index} style={styles.card}>
            <View style={styles.topRow}>
              <View style={styles.authorRow}>
                <SkeletonCircle size={36} />
                <View style={styles.authorMeta}>
                  <SkeletonBox width={110} height={13} borderRadius={6} />
                  <SkeletonBox width={76} height={11} borderRadius={5} />
                </View>
              </View>
              <SkeletonBox width={68} height={24} borderRadius={12} />
            </View>

            <SkeletonBox width="82%" height={18} borderRadius={7} style={styles.title} />
            <SkeletonText lines={2} lineHeight={13} gap={6} lastLineWidth="70%" style={styles.summary} />

            <View style={styles.chipsRow}>
              <SkeletonBox width={74} height={24} borderRadius={12} />
              <SkeletonBox width={88} height={24} borderRadius={12} />
              <SkeletonBox width={64} height={24} borderRadius={12} />
            </View>

            <View style={styles.footerRow}>
              <SkeletonBox width={90} height={14} borderRadius={6} />
              <SkeletonBox width={96} height={32} borderRadius={16} />
            </View>
          </View>
        ))}
      </View>
    </SkeletonProvider>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    stack: {
      gap: 14,
      paddingTop: 4,
    },
    card: {
      backgroundColor: Colors.background.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: Colors.border.card,
      padding: 16,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    authorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    authorMeta: {
      gap: 6,
    },
    title: {
      marginBottom: 8,
    },
    summary: {
      marginBottom: 12,
    },
    chipsRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 14,
    },
    footerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: Colors.border.subtle,
    },
  });
}
