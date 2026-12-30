import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { GlassSheetLayout } from '@/constants/theme';
import { type FoodBusiness, useFoodCatalog } from '@/features/food';
import { HOME_GLASS } from '@/features/home/constants/home-glass.constants';
import { tintTile } from '@/features/home/utils/tint';
import { useColors, useThemedStyles } from '@/theme/app-theme';

const MAX_FEATURED_STORES = 6;

export function FoodDiningSection() {
  const styles = useThemedStyles(createStyles);
  const colors = useColors();
  const foodColor = colors.accent.amber;
  const router = useRouter();
  const { data: catalog } = useFoodCatalog();
  const stores = catalog?.stores.slice(0, MAX_FEATURED_STORES) ?? [];
  const ready = Boolean(catalog?.enabled);

  const cards =
    ready && stores.length > 0
      ? stores
      : [
          {
            business_id: 'placeholder',
            business_name: 'Campus dining',
            is_open: true,
            has_self_pick_up: true,
          } as FoodBusiness,
        ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.headingIndicator} />
          <Text style={styles.sectionTitle} accessibilityRole="header">
            Food for you
          </Text>
        </View>
        <Text style={styles.sectionSubtitle}>
          {ready && stores.length > 0 ? 'Order from ChangePay campus cafes' : 'Campus dining · open Food to order'}
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}>
        {cards.map((store) => {
          const isOpen = store.is_open !== false;
          return (
            <Pressable
              key={store.business_id}
              accessibilityRole="button"
              accessibilityLabel={store.business_name}
              onPress={() => router.push('/food')}
              style={({ pressed }) => [styles.foodCard, pressed && styles.cardPressed]}>
              <View style={[styles.iconBox, tintTile(foodColor)]}>
                <Ionicons name="restaurant" size={18} color={foodColor} />
              </View>

              <Text style={styles.storeName} numberOfLines={2}>
                {store.business_name}
              </Text>
              <View style={styles.statusRow}>
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: !ready || isOpen ? colors.status.success : colors.status.error },
                  ]}
                />
                <Text style={styles.statusText}>{ready ? (isOpen ? 'Open now' : 'Closed now') : 'Tap to browse'}</Text>
              </View>

              <Text style={[styles.pickupText, { color: foodColor }]}>
                {store.has_self_pick_up ? 'Self pickup' : 'Campus dining'}
              </Text>
              <Text style={styles.footnoteText}>{ready ? 'Order in app' : 'ChangePay ready'}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    container: {
      marginBottom: 12,
    },
    header: {
      marginBottom: 10,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 2,
    },
    headingIndicator: {
      width: 4,
      height: 16,
      borderRadius: 2,
      backgroundColor: glass.accent,
    },
    sectionTitle: {
      fontFamily: Typography.bold,
      fontSize: 17,
      color: glass.textPrimary,
    },
    sectionSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: glass.textSecondary,
      marginLeft: 12,
    },
    scrollView: {
      marginHorizontal: -GlassSheetLayout.paddingHorizontal,
    },
    scrollContent: {
      paddingHorizontal: GlassSheetLayout.paddingHorizontal,
      paddingTop: 4,
      paddingBottom: 12,
      gap: 12,
    },
    foodCard: {
      width: 132,
      overflow: 'hidden',
      borderRadius: HOME_GLASS.tileRadius,
      borderWidth: 1.4,
      borderColor: glass.cardBorder,
      padding: 14,
      backgroundColor: glass.cardFill,
      shadowColor: '#1E293B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
      elevation: 3,
    },
    iconBox: {
      width: 40,
      height: 40,
      borderRadius: HOME_GLASS.iconRadius,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
    },
    storeName: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: glass.textPrimary,
      lineHeight: 17,
      minHeight: 34,
    },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      marginTop: 2,
      marginBottom: 12,
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    statusText: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: glass.textSecondary,
    },
    pickupText: {
      fontFamily: Typography.semiBold,
      fontSize: 11,
      marginBottom: 2,
    },
    footnoteText: {
      fontFamily: Typography.regular,
      fontSize: 10,
      color: glass.textMuted,
    },
    cardPressed: {
      opacity: 0.85,
      transform: [{ scale: 0.98 }],
    },
  });
}
