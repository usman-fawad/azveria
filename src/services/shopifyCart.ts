import type { CartItem, CartPricingSummary } from '../types/store';

export interface ShopifyCartCreatePayload {
  lines: Array<{
    merchandiseId: string;
    quantity: number;
    attributes: Array<{ key: string; value: string }>;
  }>;
  note: string;
}

export interface ShopifyCheckoutResponse {
  cartId: string;
  checkoutUrl: string;
  totalQuantity: number;
}

/**
 * Computes standard cart totals with complimentary shipping and compare-at savings.
 */
export function calculateCartPricing(items: CartItem[]): CartPricingSummary {
  let subtotal = 0;
  let compareAtTotal = 0;

  for (const item of items) {
    const qty = Math.max(0, item.quantity);
    subtotal += item.unitPrice * qty;
    compareAtTotal += item.originalPrice * qty;
  }

  const roundedSubtotal = Number(subtotal.toFixed(2));
  const roundedCompareAt = Number(compareAtTotal.toFixed(2));
  const totalSavingsFromCompareAt = Math.max(
    0,
    Number((roundedCompareAt - roundedSubtotal).toFixed(2))
  );

  return {
    subtotal: roundedSubtotal,
    compareAtTotal: roundedCompareAt,
    shippingCost: 0,
    totalSavingsFromCompareAt,
  };
}

/**
 * Formats PKR price consistently across cards, PDP, and cart drawer.
 */
export function formatPrice(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-PK')}`;
}

/**
 * Prepares a typed Shopify Storefront API `cartCreate` mutation payload
 * sent to our server-side `/api/shopify-checkout` endpoint.
 */
export function buildShopifyCheckoutPayload(
  items: CartItem[]
): ShopifyCartCreatePayload {
  return {
    lines: items.map((item) => ({
      merchandiseId: item.shopifyVariantId,
      quantity: item.quantity,
      attributes: [
        ...(item.selectedColor ? [{ key: 'Color', value: item.selectedColor }] : []),
      ],
    })),
    note: 'AZVERIA order with complimentary expedited shipping.',
  };
}

/**
 * Calls the server-side Shopify checkout endpoint and returns the live checkout URL.
 */
export async function createShopifyCheckout(
  items: CartItem[]
): Promise<ShopifyCheckoutResponse> {
  const payload = buildShopifyCheckoutPayload(items);
  const res = await fetch('/api/shopify-checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  let data: {
    error?: string;
    cartId?: string;
    checkoutUrl?: string;
    totalQuantity?: number;
  } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    throw new Error('Unexpected response from checkout service.');
  }

  if (!res.ok || !data.checkoutUrl) {
    throw new Error(
      data.error || 'Unable to start Shopify checkout right now. Please try again.'
    );
  }

  return {
    cartId: data.cartId ?? '',
    checkoutUrl: data.checkoutUrl,
    totalQuantity: data.totalQuantity ?? items.reduce((sum, item) => sum + item.quantity, 0),
  };
}
