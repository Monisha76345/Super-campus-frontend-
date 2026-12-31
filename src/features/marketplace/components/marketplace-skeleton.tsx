import { StyleSheet, View } from 'react-native';

import { SkeletonBox, SkeletonProvider } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { useThemedStyles } from '@/theme/app-theme';

const ROW_COUNT = 3;

/** Mirror skeleton for the 2-column listing/product grid in `MarketplaceScreen`. */
export function MarketplaceSkeleton() {
  const styles = useThemedStyles(createStyles);

  return (
    <SkeletonProvider>
      <View style={styles.grid}>
        {Array.from({ length: ROW_COUNT }).map((_, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {[0, 1].map((colIndex) => (
              <View key={colIndex} style={styles.card}>
                <SkeletonBox width="100%" height={128} borderRadius={14} />
                <SkeletonBox width="84%" height={14} borderRadius={6} />
                <SkeletonBox width="48%" height={16} borderRadius={6} />
                <SkeletonBox width="64%" height={11} borderRadius={5} />
              </View>
            ))}
          </View>
        ))}
      </View>
    </SkeletonProvider>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    grid: {
      gap: 12,
      paddingTop: 4,
    },
    row: {
      flexDirection: 'row',
      gap: 12,
    },
    card: {
      flex: 1,
      backgroundColor: Colors.background.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: Colors.border.card,
      padding: 10,
      gap: 8,
    },
  });
}
