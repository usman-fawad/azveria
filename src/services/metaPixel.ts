declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & { disablePushState?: boolean };
    __azveriaPixelInitialized?: boolean;
  }
}

export interface MetaViewContentParams {
  contentId: string;
  value: number;
  currency: string;
}

export interface MetaAddToCartParams {
  contentId: string;
  value: number;
  currency: string;
  numItems: number;
}

const DEDUPE_WINDOW_MS = 400;
let lastPageViewKey = '';
let lastPageViewAt = 0;
let lastViewContentKey = '';
let lastViewContentAt = 0;

/**
 * Converts a Shopify GraphQL GID (e.g. `gid://shopify/ProductVariant/51755669094497`)
 * into the plain numeric string ID expected by Shopify's Meta Partner Catalog.
 */
export function extractShopifyNumericId(gidOrId: string): string {
  const trimmed = gidOrId.trim();
  if (!trimmed) return '';
  const parts = trimmed.split('/');
  return parts[parts.length - 1] ?? trimmed;
}

/**
 * Fires a single Meta Pixel `PageView` for SPA route changes while
 * deduplicating rapid React StrictMode double-effects.
 */
export function trackMetaPageView(routeKey: string): void {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  const now = Date.now();
  if (routeKey === lastPageViewKey && now - lastPageViewAt < DEDUPE_WINDOW_MS) {
    return;
  }
  lastPageViewKey = routeKey;
  lastPageViewAt = now;
  window.fbq('track', 'PageView');
}

/**
 * Fires Meta Pixel `ViewContent` on Product Detail Page load.
 */
export function trackMetaViewContent({
  contentId,
  value,
  currency,
}: MetaViewContentParams): void {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  const numericId = extractShopifyNumericId(contentId);
  if (!numericId) return;

  const now = Date.now();
  if (numericId === lastViewContentKey && now - lastViewContentAt < DEDUPE_WINDOW_MS) {
    return;
  }
  lastViewContentKey = numericId;
  lastViewContentAt = now;

  window.fbq('track', 'ViewContent', {
    content_ids: [numericId],
    content_type: 'product',
    value: Number.isFinite(value) ? Number(value) : 0,
    currency: currency || 'PKR',
  });
}

/**
 * Fires Meta Pixel `AddToCart` when a user adds an item to the cart.
 */
export function trackMetaAddToCart({
  contentId,
  value,
  currency,
  numItems,
}: MetaAddToCartParams): void {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  const numericId = extractShopifyNumericId(contentId);
  if (!numericId) return;

  window.fbq('track', 'AddToCart', {
    content_ids: [numericId],
    content_type: 'product',
    value: Number.isFinite(value) ? Number(value) : 0,
    currency: currency || 'PKR',
    num_items: Math.max(1, Math.floor(numItems)),
  });
}
