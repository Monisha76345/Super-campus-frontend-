import * as WebBrowser from 'expo-web-browser';

import {
  FOOD_PAYMENT_RETURN_URL,
  foodApi,
  type FoodCartPayload,
  type FoodOrder,
  type FoodPaymentType,
  type FoodRazorpayParams,
  newCheckoutId,
} from '@/features/food';
import {
  parseRazorpayReturnResult,
  type RazorpayCheckoutOutcome,
} from '@/features/food/hooks/use-food-checkout';
import { storeApi } from '@/features/marketplace/api/store-api';
import { useMutation } from '@/hooks/use-mutation';

export type PlacedStoreOrder = {
  order: FoodOrder;
  /** Gateway params for online payment; `null` for cash on pickup. */
  razorpayParams: FoodRazorpayParams | null;
};

async function placeStoreOrder(paymentType: FoodPaymentType, cart: FoodCartPayload): Promise<PlacedStoreOrder> {
  await storeApi.updateCart(cart);
  const order = await storeApi.createOrder({ ...cart, checkout_id: newCheckoutId(), payment_type: paymentType });

  if (paymentType === 'COD') {
    // Some stores require pay-first; the order still exists if the COD claim is refused.
    await storeApi.claimCodPayment(order.order_id).catch(() => undefined);
    return { order, razorpayParams: null };
  }

  const razorpayParams = order.payment_info?.razorpay_params ?? (await storeApi.getRazorpayParams(order.order_id));
  return { order, razorpayParams };
}

async function openStoreRazorpayCheckout(orderId: string): Promise<RazorpayCheckoutOutcome> {
  const session = await storeApi.createRazorpayCheckoutSession(orderId);
  const result = await WebBrowser.openAuthSessionAsync(
    foodApi.razorpayCheckoutUrl(session.ticket),
    FOOD_PAYMENT_RETURN_URL,
  );
  return parseRazorpayReturnResult(result);
}

/** Catalog browsing → ChangePay cart pricing → order placement → Razorpay checkout → status refresh. */
export function useStoreCheckout() {
  return {
    loadCatalog: useMutation(storeApi.listProducts, 'Could not load catalog.'),
    priceCart: useMutation(storeApi.updateCart, 'Could not price cart.'),
    placeOrder: useMutation(placeStoreOrder, 'Could not place order.'),
    openPayment: useMutation(openStoreRazorpayCheckout, 'Could not open Razorpay checkout.'),
    refreshOrder: useMutation(storeApi.getOrder, 'Could not refresh payment status.'),
    cancelCheckout: useMutation(storeApi.cancelCheckout, 'Could not cancel checkout.'),
  };
}
