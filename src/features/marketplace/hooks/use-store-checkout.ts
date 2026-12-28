import {
  type FoodCartPayload,
  type FoodOrder,
  type FoodPaymentType,
  type FoodRazorpayParams,
  newCheckoutId,
} from '@/features/food';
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

/** Catalog browsing → ChangePay cart pricing → order placement → payment status refresh. */
export function useStoreCheckout() {
  return {
    loadCatalog: useMutation(storeApi.listProducts, 'Could not load catalog.'),
    priceCart: useMutation(storeApi.updateCart, 'Could not price cart.'),
    placeOrder: useMutation(placeStoreOrder, 'Could not place order.'),
    refreshOrder: useMutation(storeApi.getOrder, 'Could not refresh payment status.'),
  };
}
