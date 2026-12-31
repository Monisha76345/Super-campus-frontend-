import { StyleSheet, View } from 'react-native';

import { SkeletonBox, SkeletonProvider } from '@/components/ui';

const BUBBLES = [
  { mine: false, width: '68%', height: 46 },
  { mine: true, width: '54%', height: 38 },
  { mine: false, width: '76%', height: 64 },
  { mine: true, width: '62%', height: 44 },
  { mine: false, width: '48%', height: 38 },
  { mine: true, width: '72%', height: 56 },
] as const;

/** Mirror skeleton for alternating message bubbles in `ChatDetailScreen`. */
export function ChatDetailSkeleton() {
  return (
    <SkeletonProvider>
      <View style={styles.container}>
        {BUBBLES.map((bubble, index) => (
          <View key={index} style={[styles.row, bubble.mine ? styles.mine : styles.theirs]}>
            <SkeletonBox width={bubble.width} height={bubble.height} borderRadius={18} />
          </View>
        ))}
      </View>
    </SkeletonProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
  },
  mine: {
    justifyContent: 'flex-end',
  },
  theirs: {
    justifyContent: 'flex-start',
  },
});
