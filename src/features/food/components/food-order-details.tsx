import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import type { FoodOrder } from '@/features/food/types/food.types';
import {
  foodLineTotalPaise,
  foodOrderNumber,
  foodStatusLabel,
  formatPaise,
} from '@/features/food/utils/food-utils';
import { useColors, useThemedStyles } from '@/theme/app-theme';

const PAID_STATUS = 'SUCCESS';
const BACK_ICON_SIZE = 16;
const STATUS_ICON_SIZE = 18;

type FoodOrderDetailsProps = {
  order: FoodOrder;
  backLabel: string;
  onBack: () => void;
  onRefresh?: () => void;
  refreshing?: boolean;
};

/** What the student ordered: shop, order number, every item with quantity and price, and the total. */
export function FoodOrderDetails({ order, backLabel, onBack, onRefresh, refreshing }: FoodOrderDetailsProps) {
  const Colors = useColors();
  const styles = useThemedStyles(createStyles);
  const paymentStatus = (order.payment_info?.status || '').toUpperCase();
  const isPaid = paymentStatus === PAID_STATUS;
  const items = order.order_items ?? [];
  const total = order.order_total ?? order.payment_info?.amount;

  return (
    <>
      <Pressable accessibilityRole="button" onPress={onBack} style={styles.backLink}>
        <Ionicons name="chevron-back" size={BACK_ICON_SIZE} color={Colors.text.accent} />
        <Text style={styles.backLinkText}>{backLabel}</Text>
      </Pressable>

      <View style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={styles.shopName}>{order.business_name || 'Campus cafe'}</Text>
            <Text style={styles.meta}>Order #{foodOrderNumber(order)}</Text>
          </View>
          <View style={[styles.statusPill, isPaid ? styles.statusPaid : styles.statusPending]}>
            <Ionicons
              name={isPaid ? 'checkmark-circle' : 'time-outline'}
              size={STATUS_ICON_SIZE}
              color={isPaid ? Colors.status.success : Colors.status.warning}
            />
            <Text style={[styles.statusText, { color: isPaid ? Colors.status.success : Colors.status.warning }]}>
              {isPaid ? 'Paid' : foodStatusLabel(paymentStatus || 'PENDING')}
            </Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <InfoCell label="Order status" value={foodStatusLabel(order.order_status)} />
          <InfoCell label="Fulfilment" value={foodStatusLabel(order.delivery_type)} />
          <InfoCell label="Payment" value={foodStatusLabel(order.payment_info?.payment_type)} />
        </View>

        <Text style={styles.sectionTitle}>Items ordered</Text>
        {items.length === 0 ? <Text style={styles.meta}>Item details are not available for this order.</Text> : null}
        {items.map((item, index) => (
          <View key={`${item.sku_id}-${index}`} style={styles.itemRow}>
            <Text style={styles.quantity}>{item.quantity}×</Text>
            <View style={styles.itemText}>
              <Text style={styles.itemName}>{item.product_name || `Item #${item.sku_id}`}</Text>
              <Text style={styles.meta}>{formatPaise(item.unit_price)} each</Text>
            </View>
            <Text style={styles.itemTotal}>{formatPaise(foodLineTotalPaise(item))}</Text>
          </View>
        ))}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatPaise(total)}</Text>
        </View>
      </View>

      {onRefresh ? (
        <Pressable
          accessibilityRole="button"
          onPress={onRefresh}
          disabled={refreshing}
          style={({ pressed }) => [styles.refreshButton, pressed && styles.pressed]}>
          {refreshing ? (
            <ActivityIndicator color={Colors.text.accent} />
          ) : (
            <Text style={styles.refreshText}>Refresh order status</Text>
          )}
        </Pressable>
      ) : null}
    </>
  );
}

function InfoCell({ label, value }: { label: string; value: string }) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.infoCell}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    backLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginBottom: 12,
    },
    backLinkText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: Colors.text.accent,
    },
    card: {
      borderRadius: 16,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      backgroundColor: Colors.background.surface,
      padding: 16,
      marginBottom: 12,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
    },
    headerText: {
      flex: 1,
    },
    shopName: {
      fontFamily: Typography.bold,
      fontSize: 17,
      color: Colors.text.primary,
    },
    meta: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary,
      marginTop: 2,
    },
    statusPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      borderWidth: 1,
    },
    statusPaid: {
      borderColor: Colors.status.success,
    },
    statusPending: {
      borderColor: Colors.status.warning,
    },
    statusText: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
    },
    infoRow: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 14,
      paddingVertical: 10,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: Colors.border.subtle,
    },
    infoCell: {
      flex: 1,
    },
    infoLabel: {
      fontFamily: Typography.regular,
      fontSize: 11,
      color: Colors.text.tertiary,
    },
    infoValue: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: Colors.text.primary,
      marginTop: 2,
    },
    sectionTitle: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: Colors.text.secondary,
      marginTop: 14,
      marginBottom: 6,
    },
    itemRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border.subtle,
    },
    quantity: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: Colors.text.accent,
      minWidth: 28,
    },
    itemText: {
      flex: 1,
    },
    itemName: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: Colors.text.primary,
    },
    itemTotal: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: Colors.text.primary,
    },
    totalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 12,
    },
    totalLabel: {
      fontFamily: Typography.bold,
      fontSize: 15,
      color: Colors.text.primary,
    },
    totalValue: {
      fontFamily: Typography.bold,
      fontSize: 17,
      color: Colors.text.primary,
    },
    refreshButton: {
      alignItems: 'center',
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      marginBottom: 12,
    },
    refreshText: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: Colors.text.accent,
    },
    pressed: {
      opacity: 0.85,
    },
  });
}
