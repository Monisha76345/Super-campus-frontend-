import { StyleSheet, View } from 'react-native';

import { SkeletonBox, SkeletonCircle, SkeletonProvider, SkeletonText } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { useThemedStyles } from '@/theme/app-theme';

const FEED_CARD_COUNT = 3;

/** Mirror skeleton for campus feed posts in `DiscoverFeedScreen`. */
export function FeedSkeleton() {
  const styles = useThemedStyles(createStyles);

  return (
    <SkeletonProvider>
      <View style={styles.stack}>
        {Array.from({ length: FEED_CARD_COUNT }).map((_, index) => (
          <View key={index} style={styles.card}>
            <View style={styles.header}>
              <SkeletonCircle size={40} />
              <View style={styles.authorMeta}>
                <SkeletonBox width={130} height={14} borderRadius={6} />
                <SkeletonBox width={84} height={11} borderRadius={5} />
              </View>
            </View>
            <SkeletonText lines={2} lineHeight={13} gap={6} lastLineWidth="72%" />
            <SkeletonBox width="100%" height={170} borderRadius={14} />
            <View style={styles.actions}>
              <SkeletonBox width={58} height={24} borderRadius={12} />
              <SkeletonBox width={58} height={24} borderRadius={12} />
              <SkeletonBox width={58} height={24} borderRadius={12} />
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
      paddingTop: 6,
    },
    card: {
      backgroundColor: Colors.campusGlass.cardFill,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: Colors.campusGlass.cardBorder,
      padding: 16,
      gap: 12,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    authorMeta: {
      gap: 6,
    },
    actions: {
      flexDirection: 'row',
      gap: 12,
      paddingTop: 2,
    },
  });
}
