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

async function placeRazorpayOrder(payload: FoodCartPayload): Promise<FoodOrder> {
  await foodApi.updateCart(payload);
  return foodApi.createOrder({ ...payload, checkout_id: newCheckoutId(), payment_type: 'RAZORPAY' });
}

async function openRazorpayCheckout(orderId: string): Promise<void> {
  const session = await foodApi.createRazorpayCheckoutSession(orderId);
  await WebBrowser.openAuthSessionAsync(foodApi.razorpayCheckoutUrl(session.ticket), FOOD_PAYMENT_RETURN_URL);
}

type UseFoodCheckoutReturn = {
  priceCart: Mutation<[FoodCartPayload], FoodCart>;
  saveAddress: Mutation<[CreateFoodAddressPayload], FoodAddress>;
  placeOrder: Mutation<[FoodCartPayload], FoodOrder>;
  openPayment: Mutation<[string], void>;
  refreshOrder: Mutation<[string], FoodOrder>;
};

/** Cart pricing → order → Razorpay payment → status refresh. */
export function useFoodCheckout(): UseFoodCheckoutReturn {
  return {
    priceCart: useMutation(foodApi.updateCart, 'Could not price cart.'),
    saveAddress: useMutation(foodApi.createAddress, 'Could not save delivery address.'),
    placeOrder: useMutation(placeRazorpayOrder, 'Could not place order.'),
    openPayment: useMutation(openRazorpayCheckout, 'Could not open Razorpay checkout.'),
    refreshOrder: useMutation(foodApi.getOrder, 'Could not refresh payment status.'),
  };
}
