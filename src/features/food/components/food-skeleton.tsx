import { StyleSheet, View } from 'react-native';

import { SkeletonBox, SkeletonProvider, SkeletonText } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { useThemedStyles } from '@/theme/app-theme';

const STORE_CARD_COUNT = 4;

/** Mirror skeleton for campus food outlets in `FoodScreen`. */
export function FoodSkeleton() {
  const styles = useThemedStyles(createStyles);

  return (
    <SkeletonProvider>
      <View style={styles.stack}>
        {Array.from({ length: STORE_CARD_COUNT }).map((_, index) => (
          <View key={index} style={styles.card}>
            <SkeletonBox width={76} height={76} borderRadius={14} />
            <View style={styles.info}>
              <SkeletonBox width="68%" height={16} borderRadius={6} />
              <SkeletonText lines={2} lineHeight={11} gap={5} lastLineWidth="55%" />
              <View style={styles.chips}>
                <SkeletonBox width={62} height={20} borderRadius={10} />
                <SkeletonBox width={74} height={20} borderRadius={10} />
              </View>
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
      gap: 12,
      paddingVertical: 8,
    },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: Colors.background.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: Colors.border.card,
      padding: 12,
    },
    info: {
      flex: 1,
      gap: 8,
    },
    chips: {
      flexDirection: 'row',
      gap: 8,
    },
  });
}
