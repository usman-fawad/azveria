import type { CartItem, CartPricingSummary } from '../types/store';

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
