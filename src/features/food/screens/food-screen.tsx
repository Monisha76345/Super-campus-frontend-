import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as WebBrowser from 'expo-web-browser';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Banner, CampusCard, Note, useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { CampusScreen } from '@/layouts';
import { errorMessage } from '@/lib/api/error-message';
import { firstIssueMessage } from '@/lib/validation/field-errors';
import { useColors } from '@/theme/app-theme';
import { FoodOrderDetails } from '@/features/food/components/food-order-details';
import { FoodSkeleton } from '@/features/food/components/food-skeleton';
import { CAMPUS_ADDRESS_DEFAULTS } from '@/features/food/constants/food.constants';
import { useFoodAddresses } from '@/features/food/hooks/use-food-addresses';
import { useFoodCatalog } from '@/features/food/hooks/use-food-catalog';
import { useFoodCheckout } from '@/features/food/hooks/use-food-checkout';
import { useFoodStoreMenu } from '@/features/food/hooks/use-food-store-menu';
import { createFoodAddressFormSchema } from '@/features/food/schemas/food.schema';
import type {
  FoodBusiness,
  FoodCartPayload,
  FoodDeliveryType,
  FoodOrder,
  FoodProduct,
  LocalCartLine,
} from '@/features/food/types/food.types';
import {
  foodOrderNumber,
  formatPaise,
  resolveProductImage,
  withCartItemDetails,
} from '@/features/food/utils/food-utils';

type Step = 'stores' | 'menu' | 'cart' | 'orders' | 'order' | 'pay';

const CHANGEPAY_NOT_CONFIGURED =
  'ChangePay is not configured on the backend. Add CHANGEPAY_BASE_URL, CHANGEPAY_THIRD_PARTY_ID, CHANGEPAY_EXTERNAL_TOKEN, and CHANGEPAY_CLUSTER_ID, then restart the API.';

WebBrowser.maybeCompleteAuthSession();

function isPaid(order: FoodOrder): boolean {
  return (order.payment_info?.status || '').toUpperCase() === 'SUCCESS';
}

export function FoodScreen() {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const { showAlert } = useAppAlert();
  const catalog = useFoodCatalog();
  const storeMenu = useFoodStoreMenu();
  const checkout = useFoodCheckout();

  const [step, setStep] = useState<Step>('stores');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selected, setSelected] = useState<FoodBusiness | null>(null);
  const [products, setProducts] = useState<FoodProduct[]>([]);
  const [cart, setCart] = useState<LocalCartLine[]>([]);
  const [note, setNote] = useState('');
  const [serverTotalPaise, setServerTotalPaise] = useState<number | null>(null);
  const [deliveryType, setDeliveryType] = useState<FoodDeliveryType>('SELF_PICK_UP');
  const [chosenAddressId, setChosenAddressId] = useState<string | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressName, setAddressName] = useState('Hostel');
  const [prettyAddress, setPrettyAddress] = useState('NMIT Campus, Bengaluru');
  const [house, setHouse] = useState('Block A');
  const [landmark, setLandmark] = useState('Near main gate');
  const [pendingOrder, setPendingOrder] = useState<FoodOrder | null>(null);
  const [pollHint, setPollHint] = useState<string | null>(null);
  const [viewedOrder, setViewedOrder] = useState<FoodOrder | null>(null);

  const canPickup = selected?.has_self_pick_up !== false;
  const canDeliver = selected?.has_delivery === true;

  const loading = catalog.isLoading;
  const enabled = catalog.data?.enabled ?? false;
  const stores = catalog.data?.stores ?? [];
  const orders = catalog.data?.orders ?? [];
  const catalogError =
    catalog.error ??
    (catalog.data && !catalog.data.enabled ? CHANGEPAY_NOT_CONFIGURED : null) ??
    (catalog.data?.enabled && stores.length === 0 ? 'No ChangePay businesses found for this cluster yet.' : null);
  const error = actionError ?? catalogError;
  const setError = setActionError;
  const loadStores = catalog.refetch;

  const addressesResource = useFoodAddresses(canDeliver);
  const addresses = addressesResource.data ?? [];
  // Keep the user's choice while it still exists; otherwise default to the first saved address.
  const selectedAddressId =
    chosenAddressId && addresses.some((address) => address.address_id === chosenAddressId)
      ? chosenAddressId
      : (addresses[0]?.address_id ?? null);

  const openStore = async (store: FoodBusiness) => {
    setBusy(true);
    setError(null);
    try {
      const { business, products: menu } = await storeMenu.mutate(store);
      setSelected(business);
      setProducts(menu);
      setCart([]);
      setServerTotalPaise(null);
      setPendingOrder(null);
      setPollHint(null);
      const pickupOk = business.has_self_pick_up !== false;
      const deliveryOk = business.has_delivery === true;
      setDeliveryType(pickupOk ? 'SELF_PICK_UP' : deliveryOk ? 'DA_DELIVERY' : 'SELF_PICK_UP');
      setStep('menu');
    } catch (err) {
      setError(errorMessage(err, 'Could not load menu.'));
    } finally {
      setBusy(false);
    }
  };

  const addSku = (product: FoodProduct) => {
    const sku =
      product.skus?.find((s) => s.is_active !== false && s.in_stock !== false) ?? product.skus?.[0];
    if (!sku) {
      showAlert('Unavailable', 'No sellable size is available for this item.', 'warning');
      return;
    }
    const imageUrl = resolveProductImage(product);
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
          imageUrl,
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

  const buildCartPayload = (): FoodCartPayload | null => {
    if (!selected) return null;
    if (deliveryType === 'DA_DELIVERY' && !selectedAddressId) {
      return null;
    }
    return {
      business_id: selected.business_id,
      delivery_type: deliveryType,
      order_items: cart.map((line) => ({ sku_id: line.skuId, quantity: line.quantity })),
      delivery_address_id:
        deliveryType === 'DA_DELIVERY' ? selectedAddressId || undefined : undefined,
      customer_note: note.trim() || undefined,
    };
  };

  const priceCart = async () => {
    if (!selected || cart.length === 0) return;
    if (deliveryType === 'DA_DELIVERY' && !selectedAddressId) {
      setError('Select or add a delivery location before reviewing the cart.');
      setShowAddressForm(addresses.length === 0);
      setStep('cart');
      return;
    }
    const payload = buildCartPayload();
    if (!payload) {
      setError('Select a delivery location to continue.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const priced = await checkout.priceCart.mutate(payload);
      setServerTotalPaise(priced.order_total ?? null);
      if (Array.isArray(priced.errors) && priced.errors.length > 0) {
        setError('Cart has pricing warnings. Check items and try again.');
      }
      setStep('cart');
    } catch (err) {
      setError(errorMessage(err, 'Could not price cart.'));
    } finally {
      setBusy(false);
    }
  };

  const saveAddress = async () => {
    const parsed = createFoodAddressFormSchema.safeParse({
      address_name: addressName,
      pretty_address: prettyAddress,
      lat: CAMPUS_ADDRESS_DEFAULTS.lat,
      lon: CAMPUS_ADDRESS_DEFAULTS.lon,
      geo_addr: {
        house,
        city: CAMPUS_ADDRESS_DEFAULTS.city,
        state: CAMPUS_ADDRESS_DEFAULTS.state,
        pincode: CAMPUS_ADDRESS_DEFAULTS.pincode,
        landmark: landmark.trim() || 'Campus',
      },
    });
    if (!parsed.success || !house.trim()) {
      setError(parsed.success ? 'Fill address name, house/block, and full address.' : firstIssueMessage(parsed.error));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const created = await checkout.saveAddress.mutate(parsed.data);
      addressesResource.setData((prev) => [...(prev ?? []), created]);
      setChosenAddressId(created.address_id);
      setShowAddressForm(false);
      setServerTotalPaise(null);
    } catch (err) {
      setError(errorMessage(err, 'Could not save delivery address.'));
    } finally {
      setBusy(false);
    }
  };

  const finishPaidOrder = (order: FoodOrder) => {
    showAlert('Payment confirmed', `Order ${foodOrderNumber(order)} is paid.`, 'success');
    setViewedOrder(withCartItemDetails(order, cart));
    setPendingOrder(null);
    setPollHint(null);
    setCart([]);
    setSelected(null);
    setStep('order');
    void loadStores();
  };

  const openOrderDetails = (order: FoodOrder) => {
    setError(null);
    setViewedOrder(order);
    setStep('order');
  };

  const refreshViewedOrder = async () => {
    if (!viewedOrder?.order_id) return;
    setError(null);
    try {
      const latest = await checkout.refreshOrder.mutate(viewedOrder.order_id);
      setViewedOrder((current) =>
        current?.order_items?.length && !latest.order_items?.length
          ? { ...latest, order_items: current.order_items }
          : latest,
      );
    } catch (err) {
      setError(errorMessage(err, 'Could not refresh the order.'));
    }
  };

  const placeOrder = async () => {
    if (!selected || cart.length === 0) return;
    if (deliveryType === 'DA_DELIVERY' && !selectedAddressId) {
      setError('Select a delivery location before paying.');
      setShowAddressForm(addresses.length === 0);
      return;
    }
    const payload = buildCartPayload();
    if (!payload) {
      setError('Select a delivery location to continue.');
      return;
    }
    setBusy(true);
    setError(null);
    setPollHint(null);
    try {
      const order = await checkout.placeOrder.mutate(payload);

      setPendingOrder(order);
      setCart([]);
      setStep('pay');
      setPollHint('Opening Razorpay… After payment, status updates when ChangePay confirms SUCCESS.');

      let checkoutOutcome: { status: string; error?: string } | null = null;
      try {
        checkoutOutcome = await checkout.openPayment.mutate(order.order_id);
      } catch (checkoutErr) {
        setPollHint(
          errorMessage(checkoutErr, 'Could not open Razorpay. Use Pay with Razorpay below, then refresh status.'),
        );
      }

      // Always refresh after the browser closes — SDK success is not proof of payment.
      const latest = await checkout.refreshOrder.mutate(order.order_id);
      setPendingOrder(latest);
      if (isPaid(latest)) {
        finishPaidOrder(latest);
      } else if (checkoutOutcome?.status === 'failed') {
        setPollHint(
          checkoutOutcome.error
            ? `Payment failed: ${checkoutOutcome.error}. Tap Pay with Razorpay to retry or cancel checkout.`
            : 'Payment failed. Tap Pay with Razorpay to retry or cancel checkout.',
        );
      } else if (checkoutOutcome?.status === 'dismissed') {
        setPollHint('Checkout was closed before completion. Tap Pay with Razorpay to retry or cancel checkout.');
      } else {
        const status = (latest.payment_info?.status || '').toUpperCase();
        setPollHint(
          `Payment status: ${status || 'INITIATED'}. If you finished in Razorpay, tap Refresh payment status.`,
        );
      }
    } catch (err) {
      setError(errorMessage(err, 'Could not place order.'));
    } finally {
      setBusy(false);
    }
  };

  const refreshPaymentStatus = async () => {
    if (!pendingOrder?.order_id) return;
    setBusy(true);
    setError(null);
    try {
      const latest = await checkout.refreshOrder.mutate(pendingOrder.order_id);
      setPendingOrder(latest);
      if (isPaid(latest)) {
        finishPaidOrder(latest);
      } else {
        const status = (latest.payment_info?.status || '').toUpperCase();
        setPollHint(`Payment status: ${status || 'PENDING'}. Refresh again after paying.`);
      }
    } catch (err) {
      setError(errorMessage(err, 'Could not refresh payment status.'));
    } finally {
      setBusy(false);
    }
  };

  const resumeRazorpay = async () => {
    if (!pendingOrder?.order_id) return;
    setBusy(true);
    setError(null);
    try {
      const outcome = await checkout.openPayment.mutate(pendingOrder.order_id);
      const latest = await checkout.refreshOrder.mutate(pendingOrder.order_id);
      setPendingOrder(latest);
      if (isPaid(latest)) {
        finishPaidOrder(latest);
      } else if (outcome.status === 'failed') {
        setPollHint(
          outcome.error
            ? `Payment failed: ${outcome.error}. Retry or cancel checkout.`
            : 'Payment failed. Retry or cancel checkout.',
        );
      } else if (outcome.status === 'dismissed') {
        setPollHint('Checkout was closed before completion. Retry or cancel checkout.');
      } else {
        const status = (latest.payment_info?.status || '').toUpperCase();
        setPollHint(`Payment status: ${status || 'PENDING'}. Refresh again after paying.`);
      }
    } catch (err) {
      setError(errorMessage(err, 'Could not open Razorpay checkout.'));
    } finally {
      setBusy(false);
    }
  };

  const cancelPendingCheckout = async () => {
    if (!pendingOrder?.order_id) return;
    setBusy(true);
    setError(null);
    try {
      await checkout.cancelCheckout.mutate(pendingOrder.order_id);
      setPendingOrder(null);
      setPollHint(null);
      setStep(selected ? 'menu' : 'stores');
      void loadStores();
    } catch (err) {
      setError(errorMessage(err, 'Could not cancel checkout.'));
    } finally {
      setBusy(false);
    }
  };

  const localTotal = cart.reduce((sum, line) => sum + line.unitPricePaise * line.quantity, 0);

  const fulfilmentLabel =
    deliveryType === 'DA_DELIVERY' ? 'delivery' : 'self-pickup';

  return (
    <CampusScreen title="Campus dining" subtitle="Same Campus. Healthier You." activeTab="services">
      <Banner
        kicker="FOOD FOR YOU"
        title={
          step === 'stores'
            ? 'Campus kitchens'
            : step === 'orders'
              ? 'Your orders'
              : step === 'order'
                ? 'Order details'
                : step === 'pay'
                ? 'Complete payment'
                : selected?.business_name || 'Menu'
        }
        body={
          step === 'stores'
            ? 'Order from ChangePay campus cafes. Pay online with Razorpay.'
            : step === 'menu'
              ? 'Tap + to add items, then review your cart.'
              : step === 'orders'
                ? 'Recent ChangePay orders for this account. Tap an order to see what you ordered.'
                : step === 'order'
                  ? 'Everything you ordered, with quantities and prices.'
                  : step === 'pay'
                  ? 'Pay with Razorpay, then refresh until ChangePay reports SUCCESS.'
                  : `Confirm ChangePay totals, choose ${fulfilmentLabel}, then pay online.`
        }
      />

      {loading ? (
        <FoodSkeleton />
      ) : null}

      {error ? <Note>{error}</Note> : null}
      {pollHint ? <Note>{pollHint}</Note> : null}

      {!loading && step === 'stores' ? (
        <>
          {enabled && stores.length === 0 ? (
            <Note>No food businesses found for this ChangePay cluster yet.</Note>
          ) : null}
          {stores.map((store) => (
            <CampusCard
              key={store.business_id}
              icon="restaurant"
              title={store.business_name}
              detail={
                [
                  store.has_self_pick_up !== false ? 'Self pickup' : null,
                  store.has_delivery ? 'Delivery' : null,
                  'Razorpay',
                ]
                  .filter(Boolean)
                  .join(' · ') || 'Check fulfilment options'
              }
              meta={store.is_open === false ? 'Closed' : 'Open'}
              accent="#F59E0B"
              onPress={() => void openStore(store)}
            />
          ))}
          <Pressable
            accessibilityRole="button"
            onPress={() => setStep('orders')}
            style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}>
            <Text style={styles.secondaryBtnText}>
              {orders.length ? `My orders (${orders.length})` : 'My orders'}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => void loadStores()}
            style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}>
            <Text style={styles.secondaryBtnText}>{busy ? 'Loading…' : 'Refresh stores'}</Text>
          </Pressable>
        </>
      ) : null}

      {!loading && step === 'orders' ? (
        <>
          <Pressable
            accessibilityRole="button"
            onPress={() => setStep('stores')}
            style={styles.backLink}>
            <Ionicons name="chevron-back" size={16} color={Colors.text.accent} />
            <Text style={styles.backLinkText}>All stores</Text>
          </Pressable>
          {orders.length === 0 ? <Note>No food orders yet. Place an order to see it here.</Note> : null}
          {orders.map((order) => {
            const itemNames = (order.order_items || [])
              .map((item) => item.product_name)
              .filter(Boolean)
              .join(', ');
            const orderNo = foodOrderNumber(order);
            return (
              <Pressable
                key={order.order_id}
                accessibilityRole="button"
                accessibilityLabel={`View order ${orderNo}`}
                onPress={() => openOrderDetails(order)}
                style={({ pressed }) => [styles.orderRow, pressed && styles.pressed]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.productTitle}>{order.business_name || 'Campus cafe'}</Text>
                  <Text style={styles.productMeta}>
                    {itemNames || 'Food order'} · #{orderNo}
                  </Text>
                  <Text style={styles.productMeta}>
                    {order.order_status || 'UNKNOWN'} · {order.delivery_type || '—'} ·{' '}
                    {order.payment_info?.payment_type || '—'} · {formatPaise(order.order_total)}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={Colors.text.secondary} />
              </Pressable>
            );
          })}
        </>
      ) : null}

      {!loading && step === 'order' && viewedOrder ? (
        <FoodOrderDetails
          order={viewedOrder}
          backLabel="My orders"
          onBack={() => setStep('orders')}
          onRefresh={() => void refreshViewedOrder()}
          refreshing={checkout.refreshOrder.isPending}
        />
      ) : null}

      {!loading && step === 'menu' && selected ? (
        <>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setStep('stores');
              setSelected(null);
            }}
            style={styles.backLink}>
            <Ionicons name="chevron-back" size={16} color={Colors.text.accent} />
            <Text style={styles.backLinkText}>All stores</Text>
          </Pressable>

          {products.length === 0 ? <Note>No products listed for this store.</Note> : null}
          {products.map((product) => {
            const sku =
              product.skus?.find((s) => s.is_active !== false && s.in_stock !== false) ??
              product.skus?.[0];
            const imageUrl = resolveProductImage(product);
            return (
              <Pressable
                key={product.product_id}
                accessibilityRole="button"
                onPress={() => addSku(product)}
                style={({ pressed }) => [styles.productRow, pressed && styles.pressed]}>
                {imageUrl ? (
                  <Image source={{ uri: imageUrl }} style={styles.productImage} contentFit="cover" />
                ) : (
                  <View style={[styles.productImage, styles.productImageFallback]}>
                    <Ionicons name="fast-food-outline" size={22} color={Colors.text.secondary} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.productTitle}>{product.product_name}</Text>
                  <Text style={styles.productMeta}>
                    {formatPaise(sku?.base_price)}
                    {product.is_available === false ? ' · Unavailable' : ''}
                  </Text>
                </View>
                <Ionicons name="add-circle" size={22} color={Colors.primary.main} />
              </Pressable>
            );
          })}

          {cart.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void priceCart()}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.pressed,
                busy && styles.disabled,
              ]}>
              <Text style={styles.primaryBtnText}>
                {busy
                  ? 'Pricing…'
                  : `Review cart · ${cart.reduce((n, l) => n + l.quantity, 0)} items`}
              </Text>
            </Pressable>
          ) : null}
        </>
      ) : null}

      {!loading && step === 'cart' && selected ? (
        <>
          <Pressable accessibilityRole="button" onPress={() => setStep('menu')} style={styles.backLink}>
            <Ionicons name="chevron-back" size={16} color={Colors.text.accent} />
            <Text style={styles.backLinkText}>Back to menu</Text>
          </Pressable>

          {cart.map((line) => (
            <View key={line.skuId} style={styles.cartRow}>
              {line.imageUrl ? (
                <Image source={{ uri: line.imageUrl }} style={styles.cartImage} contentFit="cover" />
              ) : (
                <View style={[styles.cartImage, styles.productImageFallback]}>
                  <Ionicons name="fast-food-outline" size={16} color={Colors.text.secondary} />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.productTitle}>{line.productName}</Text>
                <Text style={styles.productMeta}>{formatPaise(line.unitPricePaise)} each</Text>
              </View>
              <View style={styles.qtyRow}>
                <Pressable onPress={() => changeQty(line.skuId, -1)} hitSlop={8}>
                  <Ionicons name="remove-circle-outline" size={22} color={Colors.text.secondary} />
                </Pressable>
                <Text style={styles.qtyText}>{line.quantity}</Text>
                <Pressable onPress={() => changeQty(line.skuId, 1)} hitSlop={8}>
                  <Ionicons name="add-circle-outline" size={22} color={Colors.primary.main} />
                </Pressable>
              </View>
            </View>
          ))}

          <Text style={styles.sectionLabel}>Fulfilment & delivery location</Text>
          <View style={styles.modeRow}>
            {canPickup ? (
              <Pressable
                onPress={() => {
                  setDeliveryType('SELF_PICK_UP');
                  setServerTotalPaise(null);
                }}
                style={[styles.modeChip, deliveryType === 'SELF_PICK_UP' && styles.modeChipActive]}>
                <Text
                  style={[
                    styles.modeChipText,
                    deliveryType === 'SELF_PICK_UP' && styles.modeChipTextActive,
                  ]}>
                  Self pickup
                </Text>
              </Pressable>
            ) : null}
            {canDeliver ? (
              <Pressable
                onPress={() => {
                  setDeliveryType('DA_DELIVERY');
                  setServerTotalPaise(null);
                  setShowAddressForm(addresses.length === 0);
                }}
                style={[styles.modeChip, deliveryType === 'DA_DELIVERY' && styles.modeChipActive]}>
                <Text
                  style={[
                    styles.modeChipText,
                    deliveryType === 'DA_DELIVERY' && styles.modeChipTextActive,
                  ]}>
                  Delivery
                </Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={() =>
                  showAlert(
                    'Delivery unavailable',
                    'This cafe has not enabled delivery in ChangePay SellerApp yet. Use self pickup, or ask the merchant to turn on has_delivery.',
                    'info',
                  )
                }
                style={[styles.modeChip, styles.modeChipDisabled]}>
                <Text style={styles.modeChipText}>Delivery unavailable</Text>
              </Pressable>
            )}
          </View>
          {!canDeliver ? (
            <Note>Delivery location can be chosen after the store enables delivery.</Note>
          ) : null}

          {deliveryType === 'DA_DELIVERY' ? (
            <View style={styles.addressBox}>
              <Text style={styles.sectionLabel}>Delivery location</Text>
              {addresses.length === 0 ? (
                <Note>No saved addresses yet. Add one to place a delivery order.</Note>
              ) : (
                addresses.map((addr) => {
                  const active = selectedAddressId === addr.address_id;
                  return (
                    <Pressable
                      key={addr.address_id}
                      onPress={() => {
                        setChosenAddressId(addr.address_id);
                        setServerTotalPaise(null);
                      }}
                      style={[styles.addressRow, active && styles.addressRowActive]}>
                      <Ionicons
                        name={active ? 'radio-button-on' : 'radio-button-off'}
                        size={18}
                        color={active ? Colors.primary.main : Colors.text.secondary}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.productTitle}>{addr.address_name || 'Address'}</Text>
                        <Text style={styles.productMeta}>{addr.pretty_address || '—'}</Text>
                      </View>
                    </Pressable>
                  );
                })
              )}
              <Pressable
                onPress={() => setShowAddressForm((v) => !v)}
                style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}>
                <Text style={styles.secondaryBtnText}>
                  {showAddressForm ? 'Hide address form' : 'Add delivery location'}
                </Text>
              </Pressable>
              {showAddressForm ? (
                <View style={styles.addressForm}>
                  <TextInput
                    value={addressName}
                    onChangeText={setAddressName}
                    placeholder="Label (Hostel / Room)"
                    placeholderTextColor={Colors.text.tertiary}
                    style={styles.noteInput}
                  />
                  <TextInput
                    value={house}
                    onChangeText={setHouse}
                    placeholder="House / Block"
                    placeholderTextColor={Colors.text.tertiary}
                    style={styles.noteInput}
                  />
                  <TextInput
                    value={prettyAddress}
                    onChangeText={setPrettyAddress}
                    placeholder="Full address"
                    placeholderTextColor={Colors.text.tertiary}
                    style={styles.noteInput}
                  />
                  <TextInput
                    value={landmark}
                    onChangeText={setLandmark}
                    placeholder="Landmark"
                    placeholderTextColor={Colors.text.tertiary}
                    style={styles.noteInput}
                  />
                  <Pressable
                    disabled={busy}
                    onPress={() => void saveAddress()}
                    style={({ pressed }) => [
                      styles.secondaryBtn,
                      pressed && styles.pressed,
                      busy && styles.disabled,
                    ]}>
                    <Text style={styles.secondaryBtnText}>
                      {busy ? 'Saving…' : 'Save location'}
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          ) : null}

          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Note for the kitchen (optional)"
            placeholderTextColor={Colors.text.tertiary}
            style={styles.noteInput}
          />

          <View style={styles.totalBox}>
            <Text style={styles.totalLabel}>Catalog estimate</Text>
            <Text style={styles.totalValue}>{formatPaise(localTotal)}</Text>
          </View>
          <View style={styles.totalBox}>
            <Text style={styles.totalLabel}>ChangePay total</Text>
            <Text style={styles.totalValue}>{formatPaise(serverTotalPaise)}</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            disabled={busy || cart.length === 0}
            onPress={() => void priceCart()}
            style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}>
            <Text style={styles.secondaryBtnText}>{busy ? 'Updating…' : 'Reprice cart'}</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            disabled={busy || cart.length === 0}
            onPress={() => void placeOrder()}
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && styles.pressed,
              busy && styles.disabled,
            ]}>
            <Text style={styles.primaryBtnText}>
              {busy ? 'Starting payment…' : 'Pay with Razorpay'}
            </Text>
          </Pressable>
        </>
      ) : null}

      {!loading && step === 'pay' && pendingOrder ? (
        <>
          <Pressable
            accessibilityRole="button"
            onPress={() => setStep(selected ? 'menu' : 'stores')}
            style={styles.backLink}>
            <Ionicons name="chevron-back" size={16} color={Colors.text.accent} />
            <Text style={styles.backLinkText}>Back</Text>
          </Pressable>
          <View style={styles.payCard}>
            <Text style={styles.productTitle}>
              Order {foodOrderNumber(pendingOrder)}
            </Text>
            <Text style={styles.productMeta}>
              Amount {formatPaise(pendingOrder.payment_info?.amount ?? pendingOrder.order_total)} ·{' '}
              {(pendingOrder.payment_info?.status || 'INITIATED').toUpperCase()} ·{' '}
              {pendingOrder.delivery_type || deliveryType}
            </Text>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void resumeRazorpay()}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.pressed,
                busy && styles.disabled,
              ]}>
              <Text style={styles.primaryBtnText}>
                {busy ? 'Opening…' : 'Pay with Razorpay'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void refreshPaymentStatus()}
              style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}>
              <Text style={styles.secondaryBtnText}>
                {busy ? 'Checking…' : 'Refresh payment status'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void cancelPendingCheckout()}
              style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}>
              <Text style={styles.secondaryBtnText}>Cancel checkout</Text>
            </Pressable>
          </View>
        </>
      ) : null}
    </CampusScreen>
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
    productRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      paddingHorizontal: 12,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      backgroundColor: Colors.background.surface,
      marginBottom: 10,
    },
    productImage: {
      width: 56,
      height: 56,
      borderRadius: 12,
      backgroundColor: Colors.background.input,
    },
    productImageFallback: {
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: Colors.border.subtle,
    },
    cartImage: {
      width: 44,
      height: 44,
      borderRadius: 10,
      backgroundColor: Colors.background.input,
    },
    productTitle: {
      fontFamily: Typography.semiBold,
      fontSize: 15,
      color: Colors.text.primary,
    },
    productMeta: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary,
      marginTop: 2,
    },
    cartRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border.subtle,
    },
    orderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 14,
      paddingHorizontal: 14,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      backgroundColor: Colors.background.surface,
      marginBottom: 10,
    },
    qtyRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    qtyText: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: Colors.text.primary,
      minWidth: 18,
      textAlign: 'center',
    },
    sectionLabel: {
      marginTop: 16,
      marginBottom: 8,
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: Colors.text.secondary,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    modeRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 8,
    },
    modeChip: {
      borderRadius: 999,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      paddingHorizontal: 14,
      paddingVertical: 8,
      backgroundColor: Colors.background.surface,
    },
    modeChipActive: {
      borderColor: Colors.primary.main,
      backgroundColor: Colors.primary.main,
    },
    modeChipDisabled: {
      opacity: 0.55,
    },
    modeChipText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: Colors.text.secondary,
    },
    modeChipTextActive: {
      color: Colors.text.onBrand ?? '#fff',
    },
    addressBox: {
      marginTop: 4,
      marginBottom: 8,
    },
    addressRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 12,
      paddingHorizontal: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      backgroundColor: Colors.background.surface,
      marginBottom: 8,
    },
    addressRowActive: {
      borderColor: Colors.primary.main,
    },
    addressForm: {
      marginTop: 4,
    },
    noteInput: {
      marginTop: 10,
      marginBottom: 4,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      color: Colors.text.primary,
      backgroundColor: Colors.background.input,
      fontFamily: Typography.regular,
      fontSize: 14,
    },
    totalBox: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginVertical: 4,
    },
    totalLabel: {
      fontFamily: Typography.regular,
      fontSize: 14,
      color: Colors.text.secondary,
    },
    totalValue: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: Colors.text.primary,
    },
    payCard: {
      borderRadius: 14,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      backgroundColor: Colors.background.surface,
      padding: 16,
    },
    primaryBtn: {
      marginTop: 16,
      backgroundColor: Colors.primary.main,
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: 'center',
    },
    primaryBtnText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: Colors.text.onBrand ?? '#fff',
    },
    secondaryBtn: {
      marginTop: 12,
      borderRadius: 14,
      paddingVertical: 12,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      backgroundColor: Colors.background.surface,
    },
    secondaryBtnText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: Colors.text.accent,
    },
    pressed: { opacity: 0.85 },
    disabled: { opacity: 0.55 },
  });
}
