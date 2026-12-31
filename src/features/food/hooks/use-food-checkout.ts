import * as WebBrowser from 'expo-web-browser';

import { FOOD_PAYMENT_RETURN_URL } from '@/features/food/constants/food.constants';
import { foodApi } from '@/features/food/api/food-api';
import type {
  CreateFoodAddressPayload,
  FoodAddress,
  FoodCart,
  FoodCartPayload,
  FoodOrder,
} from '@/features/food/types/food.types';
import { newCheckoutId } from '@/features/food/utils/food-utils';
import { type Mutation, useMutation } from '@/hooks/use-mutation';

export type RazorpayCheckoutOutcome = {
  status: 'success' | 'dismissed' | 'failed';
  error?: string;
};

export function parseRazorpayReturnResult(result: WebBrowser.WebBrowserAuthSessionResult): RazorpayCheckoutOutcome {
  if (result.type !== 'success' || !result.url) {
    return { status: 'dismissed' };
  }
  const queryStart = result.url.indexOf('?');
  if (queryStart === -1) {
    return { status: 'dismissed' };
  }
  const params = new URLSearchParams(result.url.slice(queryStart + 1));
  const status = params.get('status');
  if (status === 'success') {
    return { status: 'success' };
  }
  if (status === 'failed') {
    return { status: 'failed', error: params.get('error') || undefined };
  }
  return { status: 'dismissed' };
}

async function placeRazorpayOrder(payload: FoodCartPayload): Promise<FoodOrder> {
  await foodApi.updateCart(payload);
  return foodApi.createOrder({ ...payload, checkout_id: newCheckoutId(), payment_type: 'RAZORPAY' });
}

async function openRazorpayCheckout(orderId: string): Promise<RazorpayCheckoutOutcome> {
  const session = await foodApi.createRazorpayCheckoutSession(orderId);
  const result = await WebBrowser.openAuthSessionAsync(
    foodApi.razorpayCheckoutUrl(session.ticket),
    FOOD_PAYMENT_RETURN_URL,
  );
  return parseRazorpayReturnResult(result);
}

type UseFoodCheckoutReturn = {
  priceCart: Mutation<[FoodCartPayload], FoodCart>;
  saveAddress: Mutation<[CreateFoodAddressPayload], FoodAddress>;
  placeOrder: Mutation<[FoodCartPayload], FoodOrder>;
  openPayment: Mutation<[string], RazorpayCheckoutOutcome>;
  refreshOrder: Mutation<[string], FoodOrder>;
  cancelCheckout: Mutation<[string], FoodOrder>;
};

/** Cart pricing → order → Razorpay payment → status refresh. */
export function useFoodCheckout(): UseFoodCheckoutReturn {
  return {
    priceCart: useMutation(foodApi.updateCart, 'Could not price cart.'),
    saveAddress: useMutation(foodApi.createAddress, 'Could not save delivery address.'),
    placeOrder: useMutation(placeRazorpayOrder, 'Could not place order.'),
    openPayment: useMutation(openRazorpayCheckout, 'Could not open Razorpay checkout.'),
    refreshOrder: useMutation(foodApi.getOrder, 'Could not refresh payment status.'),
    cancelCheckout: useMutation(foodApi.cancelCheckout, 'Could not cancel checkout.'),
  };
}
