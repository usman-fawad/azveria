import type { CartItem, CartPricingSummary } from '../types/store';

export interface ShopifyConfig {
  storeDomain: string;
  storefrontAccessToken: string;
  apiVersion: string;
  isLiveConfigured: boolean;
}

const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env ?? {};

export const SHOPIFY_CONFIG: ShopifyConfig = {
  storeDomain: env.VITE_SHOPIFY_STORE_DOMAIN || '',
  storefrontAccessToken: env.VITE_SHOPIFY_STOREFRONT_TOKEN || '',
  apiVersion: '2025-01',
  isLiveConfigured: Boolean(env.VITE_SHOPIFY_STORE_DOMAIN && env.VITE_SHOPIFY_STOREFRONT_TOKEN),
};

export interface ShopifyCartCreatePayload {
  lines: Array<{
    merchandiseId: string;
    quantity: number;
    attributes: Array<{ key: string; value: string }>;
  }>;
  note: string;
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
 * ready to be posted to a live Shopify Storefront GraphQL endpoint once configured.
 */
export function buildShopifyCheckoutPayload(
  items: CartItem[]
): ShopifyCartCreatePayload {
  return {
    lines: items.map((item) => ({
      merchandiseId: item.shopifyVariantId,
      quantity: item.quantity,
      attributes: [
        { key: 'Finish', value: item.selectedFinish },
        { key: 'Size', value: item.selectedSize },
        ...(item.selectedColor ? [{ key: 'Gemstone Shade', value: item.selectedColor }] : []),
      ],
    })),
    note: 'AZVERIA Jewellery order with complimentary expedited shipping.',
  };
}
