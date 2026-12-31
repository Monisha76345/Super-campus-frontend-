import { StyleSheet, View } from 'react-native';

import { SkeletonBox, SkeletonCircle, SkeletonProvider } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { useThemedStyles } from '@/theme/app-theme';

const THREAD_SKELETON_COUNT = 7;

/** Mirror skeleton for chat thread rows in `InboxScreen`. */
export function InboxSkeleton() {
  const styles = useThemedStyles(createStyles);

  return (
    <SkeletonProvider>
      <View style={styles.list}>
        {Array.from({ length: THREAD_SKELETON_COUNT }).map((_, index) => (
          <View key={index} style={styles.row}>
            <SkeletonCircle size={48} />
            <View style={styles.body}>
              <View style={styles.topLine}>
                <SkeletonBox width="48%" height={15} borderRadius={6} />
                <SkeletonBox width={42} height={11} borderRadius={5} />
              </View>
              <SkeletonBox width="78%" height={12} borderRadius={5} />
            </View>
          </View>
        ))}
      </View>
    </SkeletonProvider>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    list: {
      gap: 10,
      paddingTop: 4,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: 18,
      backgroundColor: Colors.chatGlass.fill,
      borderWidth: 1,
      borderColor: Colors.chatGlass.borderSoft,
    },
    body: {
      flex: 1,
      gap: 8,
    },
    topLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
  });
}
