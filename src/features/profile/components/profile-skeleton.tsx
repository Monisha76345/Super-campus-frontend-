import { StyleSheet, View } from 'react-native';

import { SkeletonBox, SkeletonProvider } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { useThemedStyles } from '@/theme/app-theme';

/** Mirror skeleton for profile identity & menu cards while profile loads. */
export function ProfileDetailsSkeleton() {
  const styles = useThemedStyles(createStyles);

  return (
    <SkeletonProvider>
      <View style={styles.stack}>
        <View style={styles.card}>
          <SkeletonBox width="38%" height={12} borderRadius={5} />
          <SkeletonBox width="72%" height={15} borderRadius={6} />
          <SkeletonBox width="64%" height={15} borderRadius={6} />
        </View>
        <View style={styles.card}>
          <SkeletonBox width="45%" height={12} borderRadius={5} />
          <SkeletonBox width="86%" height={15} borderRadius={6} />
        </View>
      </View>
    </SkeletonProvider>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    stack: {
      gap: 12,
      marginVertical: 8,
    },
    card: {
      backgroundColor: Colors.profileGlass.cardFill,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: Colors.profileGlass.borderCard,
      padding: 16,
      gap: 10,
    },
  });
}
