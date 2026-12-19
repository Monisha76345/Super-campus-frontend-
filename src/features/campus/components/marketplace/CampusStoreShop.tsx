import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { ColorTokens, Typography, useColors } from '@/theme';

import { useAuthSession } from '@/features/auth';
import { ApiError } from '@/lib/api/api-error';

import {
  claimStoreCodPaymentApi,
  createStoreOrderApi,
  fetchMyStoreOrdersApi,
  fetchStoreBusinessesApi,
  fetchStoreOrderApi,
  fetchStoreProductsApi,
  fetchStoreRazorpayApi,
  fetchStoreStatusApi,
  formatPaise,
  newCheckoutId,
  updateStoreCartApi,
} from '../../api/store-api';
import { FoodDeliveryType, FoodPaymentType } from '../../enum/food.enums';
import { FoodBusiness, FoodOrder, FoodProduct, LocalCartLine } from '../../types/food-types';

type Step = 'stores' | 'menu' | 'cart' | 'orders' | 'pay';

interface CampusStoreShopProps {
  refreshing?: boolean;
  onRefreshDone?: () => void;
}

export function CampusStoreShop({ refreshing, onRefreshDone }: CampusStoreShopProps) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const { user } = useAuthSession();
  const token = user?.token || '';
  const tenantId = user?.tenantId || 'nmit';

  const [step, setStep] = useState<Step>('stores');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stores, setStores] = useState<FoodBusiness[]>([]);
  const [selected, setSelected] = useState<FoodBusiness | null>(null);
  const [products, setProducts] = useState<FoodProduct[]>([]);
  const [productFilter, setProductFilter] = useState('');
  const [cart, setCart] = useState<LocalCartLine[]>([]);
  const [note, setNote] = useState('');
  const [serverTotalPaise, setServerTotalPaise] = useState<number | null>(null);
  const [orders, setOrders] = useState<FoodOrder[]>([]);
  const [pendingOrder, setPendingOrder] = useState<FoodOrder | null>(null);
  const [razorpayParams, setRazorpayParams] = useState<Record<string, unknown> | null>(null);
  const [pollHint, setPollHint] = useState<string | null>(null);

  const loadStores = useCallback(async () => {
    if (!token) {
      setError('Sign in to shop the official campus store.');
      setEnabled(false);
      setStores([]);
      setOrders([]);
      setLoading(false);
      onRefreshDone?.();
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const status = await fetchStoreStatusApi(token, tenantId);
      setEnabled(status.enabled);
      if (!status.enabled) {
        setStores([]);
        setOrders([]);
        setError(
          'ChangePay is not configured. Set CHANGEPAY_* env on the API, then restart. Official Campus Store checkout needs SellerApp catalog.',
        );
        return;
      }
      const [list, myOrders] = await Promise.all([
        fetchStoreBusinessesApi(token, tenantId),
        fetchMyStoreOrdersApi(token, tenantId).catch(() => [] as FoodOrder[]),
      ]);
      setStores(list);
      setOrders(myOrders);
      if (!list.length) {
        setError('No ChangePay store businesses found for this cluster yet. Onboard the campus store in SellerApp.');
      }
    } catch (err) {
      setEnabled(false);
      setStores([]);
      setOrders([]);
      setError(err instanceof ApiError ? err.message : 'Could not load campus store.');
    } finally {
      setLoading(false);
      onRefreshDone?.();
    }
  }, [token, tenantId, onRefreshDone]);

  useEffect(() => {
    void loadStores();
  }, [loadStores]);

  useEffect(() => {
    if (refreshing) {
      void loadStores();
    }
  }, [refreshing, loadStores]);

  const openStore = async (store: FoodBusiness) => {
    if (!token) return;
    setBusy(true);
    setError(null);
    try {
      const catalog = await fetchStoreProductsApi(token, tenantId, store.business_id);
      setSelected(store);
      setProducts(catalog.results ?? []);
      setCart([]);
      setServerTotalPaise(null);
      setProductFilter('');
      setPendingOrder(null);
      setRazorpayParams(null);
      setStep('menu');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load catalog.');
    } finally {
      setBusy(false);
    }
  };

  const searchProducts = async () => {
    if (!token || !selected) return;
    setBusy(true);
    setError(null);
    try {
      const catalog = await fetchStoreProductsApi(
        token,
        tenantId,
        selected.business_id,
        productFilter.trim() || undefined,
      );
      setProducts(catalog.results ?? []);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not search products.');
    } finally {
      setBusy(false);
    }
  };

  const addSku = (product: FoodProduct) => {
    const sku =
      product.skus?.find((s) => s.is_active !== false && s.in_stock !== false) ?? product.skus?.[0];
    if (!sku) {
      Alert.alert('Unavailable', 'No sellable variant is available for this item.');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((line) => line.skuId === sku.sku_id);
      if (existing) {
        return prev.map((line) =>
          line.skuId === sku.sku_id ? { ...line, quantity: line.quantity + 1 } : line,
        );
      }
      return [
        ...prev,
        {
          skuId: sku.sku_id,
          productName: product.product_name,
          quantity: 1,
          unitPricePaise: sku.base_price ?? 0,
        },
      ];
    });
    setServerTotalPaise(null);
  };

  const changeQty = (skuId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((line) =>
          line.skuId === skuId ? { ...line, quantity: Math.max(0, line.quantity + delta) } : line,
        )
        .filter((line) => line.quantity > 0),
    );
    setServerTotalPaise(null);
  };

  const priceCart = async () => {
    if (!token || !selected || cart.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const priced = await updateStoreCartApi(token, tenantId, {
        business_id: selected.business_id,
        delivery_type: FoodDeliveryType.SelfPickUp,
        order_items: cart.map((line) => ({ sku_id: line.skuId, quantity: line.quantity })),
        customer_note: note.trim() || undefined,
      });
      setServerTotalPaise(priced.order_total ?? null);
      if (Array.isArray(priced.errors) && priced.errors.length > 0) {
        setError('Cart has pricing warnings. Check items and try again.');
      }
      setStep('cart');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not price cart.');
    } finally {
      setBusy(false);
    }
  };

  const placeOrder = async (paymentType: FoodPaymentType) => {
    if (!token || !selected || cart.length === 0) return;
    setBusy(true);
    setError(null);
    setPollHint(null);
    try {
      await updateStoreCartApi(token, tenantId, {
        business_id: selected.business_id,
        delivery_type: FoodDeliveryType.SelfPickUp,
        order_items: cart.map((line) => ({ sku_id: line.skuId, quantity: line.quantity })),
        customer_note: note.trim() || undefined,
      });
      const order = await createStoreOrderApi(token, tenantId, {
        business_id: selected.business_id,
        checkout_id: newCheckoutId(),
        delivery_type: FoodDeliveryType.SelfPickUp,
        payment_type: paymentType,
        order_items: cart.map((line) => ({ sku_id: line.skuId, quantity: line.quantity })),
        customer_note: note.trim() || undefined,
      });

      if (paymentType === FoodPaymentType.Cod) {
        try {
          await claimStoreCodPaymentApi(token, tenantId, order.order_id);
        } catch {
          // Store may require pay-first; order can still exist.
        }
        setCart([]);
        Alert.alert(
          'Order placed',
          `Order ${order.order_short_number || order.order_id.slice(0, 8)} created. Pay on campus pickup unless the store requires online payment.`,
        );
        setStep('stores');
        setSelected(null);
        void loadStores();
        return;
      }

      // RAZORPAY path — create/get gateway params and wait for ChangePay SUCCESS
      let params =
        (order.payment_info?.razorpay_params as Record<string, unknown> | undefined) || null;
      if (!params) {
        params = await fetchStoreRazorpayApi(token, tenantId, order.order_id);
      }
      setPendingOrder(order);
      setRazorpayParams(params);
      setCart([]);
      setStep('pay');
      setPollHint(
        'Complete payment in Razorpay Checkout (native SDK / payment link). Then tap Refresh payment status. Paid only when ChangePay reports SUCCESS.',
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not place order.');
    } finally {
      setBusy(false);
    }
  };

  const refreshPaymentStatus = async () => {
    if (!token || !pendingOrder?.order_id) return;
    setBusy(true);
    setError(null);
    try {
      const latest = await fetchStoreOrderApi(token, tenantId, pendingOrder.order_id);
      setPendingOrder(latest);
      const status = (latest.payment_info?.status || '').toUpperCase();
      if (status === 'SUCCESS') {
        Alert.alert(
          'Payment confirmed',
          `Order ${latest.order_short_number || latest.order_id.slice(0, 8)} is paid. Collect at campus pickup.`,
        );
        setPendingOrder(null);
        setRazorpayParams(null);
        setStep('stores');
        setSelected(null);
        void loadStores();
      } else {
        setPollHint(`Payment status: ${status || 'PENDING'}. Refresh again after paying.`);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not refresh payment status.');
    } finally {
      setBusy(false);
    }
  };

  const localTotal = cart.reduce((sum, line) => sum + line.unitPricePaise * line.quantity, 0);

  return (
    <View style={styles.root}>
      <View style={styles.storeHeroBanner}>
        <View style={styles.storeHeroLeft}>
          <View style={styles.storeVerifiedTag}>
            <Ionicons name="shield-checkmark" size={13} color="#2563EB" />
            <Text style={styles.storeVerifiedText}>ChangePay · Official Store</Text>
          </View>
          <Text style={styles.storeHeroTitle}>
            {step === 'stores'
              ? 'College Store & Essentials'
              : step === 'orders'
                ? 'Your store orders'
                : step === 'pay'
                  ? 'Complete payment'
                  : selected?.business_name || 'Catalog'}
          </Text>
          <Text style={styles.storeHeroSubtitle}>
            {step === 'stores'
              ? 'SellerApp catalog · Cart · COD or Razorpay · Campus pickup'
              : step === 'menu'
                ? 'Tap + to add items, then review cart & pay'
                : step === 'pay'
                  ? 'Pay online, then refresh until ChangePay confirms SUCCESS'
                  : 'Confirm ChangePay totals before placing the order'}
          </Text>
        </View>
      </View>

      <View style={styles.navRow}>
        {step !== 'stores' ? (
          <Pressable
            style={styles.navChip}
            onPress={() => {
              if (step === 'cart' || step === 'pay') {
                setStep(selected ? 'menu' : 'stores');
              } else if (step === 'menu') {
                setSelected(null);
                setStep('stores');
              } else {
                setStep('stores');
              }
            }}>
            <Ionicons name="arrow-back" size={14} color={Colors.primary.accent} />
            <Text style={styles.navChipText}>Back</Text>
          </Pressable>
        ) : null}
        <Pressable style={styles.navChip} onPress={() => setStep('orders')}>
          <Ionicons name="receipt-outline" size={14} color={Colors.primary.accent} />
          <Text style={styles.navChipText}>Orders</Text>
        </Pressable>
        {cart.length > 0 && step === 'menu' ? (
          <Pressable style={[styles.navChip, styles.navChipPrimary]} onPress={priceCart}>
            <Ionicons name="cart" size={14} color="#080B11" />
            <Text style={styles.navChipTextDark}>Cart ({cart.length})</Text>
          </Pressable>
        ) : null}
      </View>

      {loading ? <ActivityIndicator color={Colors.primary.main} style={{ marginVertical: 20 }} /> : null}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {pollHint ? <Text style={styles.hintText}>{pollHint}</Text> : null}

      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={!!refreshing}
            onRefresh={() => void loadStores()}
            tintColor={Colors.primary.accent}
          />
        }
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {step === 'stores' && !loading
          ? stores.map((store) => (
              <Pressable
                key={store.business_id}
                style={({ pressed }) => [styles.storeCard, pressed && { opacity: 0.85 }]}
                onPress={() => void openStore(store)}
                disabled={busy}>
                <View style={styles.storeCardIcon}>
                  <Ionicons name="storefront" size={20} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.storeCardTitle}>{store.business_name}</Text>
                  <Text style={styles.storeCardMeta}>
                    {store.is_open === false ? 'Closed' : 'Open'} · Self pickup
                    {store.cod_only ? ' · COD only' : ''}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={Colors.text.secondary} />
              </Pressable>
            ))
          : null}

        {step === 'menu' && selected ? (
          <>
            <View style={styles.searchRow}>
              <TextInput
                style={styles.searchInput}
                value={productFilter}
                onChangeText={setProductFilter}
                placeholder="Search products…"
                placeholderTextColor={Colors.text.tertiary}
                returnKeyType="search"
                onSubmitEditing={() => void searchProducts()}
              />
              <Pressable style={styles.searchBtn} onPress={() => void searchProducts()} disabled={busy}>
                <Ionicons name="search" size={16} color="#080B11" />
              </Pressable>
            </View>
            {products.map((product) => {
              const sku =
                product.skus?.find((s) => s.is_active !== false && s.in_stock !== false) ??
                product.skus?.[0];
              return (
                <View key={product.product_id} style={styles.productRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.productTitle}>{product.product_name}</Text>
                    <Text style={styles.productMeta}>{formatPaise(sku?.base_price)}</Text>
                  </View>
                  <Pressable style={styles.addBtn} onPress={() => addSku(product)}>
                    <Ionicons name="add" size={18} color="#FFFFFF" />
                  </Pressable>
                </View>
              );
            })}
            {!products.length ? (
              <Text style={styles.emptyText}>No products in this catalog yet.</Text>
            ) : null}
          </>
        ) : null}

        {step === 'cart' && selected ? (
          <>
            {cart.map((line) => (
              <View key={line.skuId} style={styles.productRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.productTitle}>{line.productName}</Text>
                  <Text style={styles.productMeta}>
                    {formatPaise(line.unitPricePaise)} × {line.quantity}
                  </Text>
                </View>
                <View style={styles.qtyRow}>
                  <Pressable style={styles.qtyBtn} onPress={() => changeQty(line.skuId, -1)}>
                    <Text style={styles.qtyBtnText}>−</Text>
                  </Pressable>
                  <Text style={styles.qtyValue}>{line.quantity}</Text>
                  <Pressable style={styles.qtyBtn} onPress={() => changeQty(line.skuId, 1)}>
                    <Text style={styles.qtyBtnText}>+</Text>
                  </Pressable>
                </View>
              </View>
            ))}
            <TextInput
              style={styles.noteInput}
              value={note}
              onChangeText={setNote}
              placeholder="Pickup note (optional)"
              placeholderTextColor={Colors.text.tertiary}
            />
            <Text style={styles.totalText}>
              Total: {formatPaise(serverTotalPaise ?? localTotal)}
            </Text>
            <Pressable
              style={[styles.payBtn, styles.payBtnCod, busy && { opacity: 0.6 }]}
              disabled={busy || cart.length === 0}
              onPress={() => void placeOrder(FoodPaymentType.Cod)}>
              <Text style={styles.payBtnText}>Place order · Pay on pickup (COD)</Text>
            </Pressable>
            {!selected.cod_only ? (
              <Pressable
                style={[styles.payBtn, styles.payBtnOnline, busy && { opacity: 0.6 }]}
                disabled={busy || cart.length === 0}
                onPress={() => void placeOrder(FoodPaymentType.Razorpay)}>
                <Ionicons name="card" size={16} color="#FFFFFF" />
                <Text style={styles.payBtnText}>Pay online · Razorpay</Text>
              </Pressable>
            ) : null}
          </>
        ) : null}

        {step === 'pay' && pendingOrder ? (
          <View style={styles.payCard}>
            <Text style={styles.productTitle}>
              Order {pendingOrder.order_short_number || pendingOrder.order_id.slice(0, 8)}
            </Text>
            <Text style={styles.productMeta}>
              Amount {formatPaise(pendingOrder.payment_info?.amount ?? pendingOrder.order_total)} ·{' '}
              {(pendingOrder.payment_info?.status || 'INITIATED').toUpperCase()}
            </Text>
            {razorpayParams ? (
              <Text style={styles.hintText}>
                Gateway order: {String(razorpayParams.order_id || '—')}
                {'\n'}Key: {String(razorpayParams.key || '—')}
                {'\n'}
                Use Razorpay Checkout SDK with these params (Expo Go needs a custom build for native
                SDK). After paying, refresh status below.
              </Text>
            ) : null}
            <Pressable
              style={[styles.payBtn, styles.payBtnOnline, busy && { opacity: 0.6 }]}
              disabled={busy}
              onPress={() => void refreshPaymentStatus()}>
              <Text style={styles.payBtnText}>Refresh payment status</Text>
            </Pressable>
          </View>
        ) : null}

        {step === 'orders'
          ? orders.map((order) => (
              <View key={order.order_id} style={styles.storeCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.storeCardTitle}>
                    #{order.order_short_number || order.order_id.slice(0, 8)}
                  </Text>
                  <Text style={styles.storeCardMeta}>
                    {order.order_status || '—'} · {order.payment_info?.payment_type || '—'} ·{' '}
                    {formatPaise(order.order_total)}
                  </Text>
                </View>
              </View>
            ))
          : null}
        {step === 'orders' && !orders.length ? (
          <Text style={styles.emptyText}>No store orders yet.</Text>
        ) : null}

        {busy ? <ActivityIndicator color={Colors.primary.accent} style={{ marginTop: 12 }} /> : null}
      </ScrollView>
    </View>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    root: {
      flex: 1,
    },
    storeHeroBanner: {
      marginHorizontal: 16,
      marginBottom: 10,
      padding: 14,
      borderRadius: 16,
      backgroundColor: '#0F172A',
      borderWidth: 1,
      borderColor: 'rgba(37, 99, 235, 0.35)',
    },
    storeHeroLeft: {
      flex: 1,
    },
    storeVerifiedTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 6,
    },
    storeVerifiedText: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: '#60A5FA',
    },
    storeHeroTitle: {
      fontFamily: Typography.bold,
      fontSize: 18,
      color: Colors.text.primary,
      marginBottom: 4,
    },
    storeHeroSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary,
      lineHeight: 17,
    },
    navRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      paddingHorizontal: 16,
      marginBottom: 8,
    },
    navChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      backgroundColor: Colors.background.surface,
    },
    navChipPrimary: {
      backgroundColor: '#38BDF8',
      borderColor: '#38BDF8',
    },
    navChipText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.primary.accent,
    },
    navChipTextDark: {
      fontFamily: Typography.bold,
      fontSize: 12,
      color: '#080B11',
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingBottom: 40,
    },
    errorText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.status.error,
      paddingHorizontal: 16,
      marginBottom: 8,
    },
    hintText: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary,
      paddingHorizontal: 16,
      marginBottom: 8,
      lineHeight: 17,
    },
    storeCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
      borderRadius: 14,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      marginBottom: 10,
    },
    storeCardIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: '#2563EB',
      alignItems: 'center',
      justifyContent: 'center',
    },
    storeCardTitle: {
      fontFamily: Typography.bold,
      fontSize: 15,
      color: Colors.text.primary,
    },
    storeCardMeta: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary,
      marginTop: 2,
    },
    searchRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 12,
    },
    searchInput: {
      flex: 1,
      backgroundColor: Colors.background.input,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      paddingHorizontal: 12,
      paddingVertical: 10,
      color: Colors.text.primary,
      fontFamily: Typography.medium,
      fontSize: 14,
    },
    searchBtn: {
      width: 44,
      borderRadius: 12,
      backgroundColor: '#38BDF8',
      alignItems: 'center',
      justifyContent: 'center',
    },
    productRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border.subtle,
    },
    productTitle: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: Colors.text.primary,
    },
    productMeta: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary,
      marginTop: 2,
    },
    addBtn: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: '#2563EB',
      alignItems: 'center',
      justifyContent: 'center',
    },
    qtyRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    qtyBtn: {
      width: 28,
      height: 28,
      borderRadius: 8,
      backgroundColor: Colors.background.elevated,
      alignItems: 'center',
      justifyContent: 'center',
    },
    qtyBtnText: {
      fontFamily: Typography.bold,
      fontSize: 16,
      color: Colors.text.primary,
    },
    qtyValue: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: Colors.text.primary,
      minWidth: 18,
      textAlign: 'center',
    },
    noteInput: {
      marginTop: 12,
      backgroundColor: Colors.background.input,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      paddingHorizontal: 12,
      paddingVertical: 10,
      color: Colors.text.primary,
      fontFamily: Typography.regular,
      fontSize: 14,
    },
    totalText: {
      fontFamily: Typography.bold,
      fontSize: 16,
      color: Colors.text.primary,
      marginVertical: 14,
    },
    payBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      borderRadius: 12,
      paddingVertical: 14,
      marginBottom: 10,
    },
    payBtnCod: {
      backgroundColor: '#0F172A',
      borderWidth: 1,
      borderColor: '#38BDF8',
    },
    payBtnOnline: {
      backgroundColor: '#2563EB',
    },
    payBtnText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: '#FFFFFF',
    },
    payCard: {
      padding: 14,
      borderRadius: 14,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
    },
    emptyText: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.secondary,
      textAlign: 'center',
      marginTop: 24,
    },
  });
}
