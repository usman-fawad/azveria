declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & { disablePushState?: boolean };
    __azveriaPixelInitialized?: boolean;
    __azveriaInitialPageView?: {
      eventId: string;
      url: string;
      capiSent: boolean;
    };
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
const EID_STORAGE_KEY = 'azveria_pixel_eid';
const EM_STORAGE_KEY = 'azveria_pixel_em';
const FBP_STORAGE_KEY = 'azveria_pixel_fbp';
const FBC_STORAGE_KEY = 'azveria_pixel_fbc';
const FBCLID_SESSION_KEY = 'azveria_pixel_fbclid';
const UTMS_SESSION_KEY = 'azveria_pixel_utms';
const CAPI_ENDPOINT = '/api/meta-capi';

let lastPageViewKey = '';
let lastPageViewAt = 0;
let lastViewContentKey = '';
let lastViewContentAt = 0;

function readCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]+)`));
  if (!match?.[1]) return undefined;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

function getCookieAttributes(maxAgeSeconds = 31536000): string {
  if (typeof window === 'undefined') return '';
  const host = window.location.hostname;
  const isRootDomain = host === 'azveria.com' || host.endsWith('.azveria.com');
  const domainPart = isRootDomain ? '; domain=.azveria.com' : '';
  const securePart = window.location.protocol === 'https:' ? '; Secure' : '';
  return `; path=/; max-age=${maxAgeSeconds}; SameSite=Lax${domainPart}${securePart}`;
}

export function createMetaEventId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().toLowerCase()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getOrCreateExternalId(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const existing = readCookie('_azv_eid') || window.localStorage.getItem(EID_STORAGE_KEY);
    if (existing) return existing;
    const generated = createMetaEventId('azv');
    window.localStorage.setItem(EID_STORAGE_KEY, generated);
    document.cookie = `_azv_eid=${encodeURIComponent(generated)}${getCookieAttributes(31536000)}`;
    return generated;
  } catch {
    return undefined;
  }
}

function getOrCreateFbpValue(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const fromCookie = readCookie('_fbp');
    if (fromCookie) {
      window.localStorage.setItem(FBP_STORAGE_KEY, fromCookie);
      return fromCookie;
    }
    const stored = window.localStorage.getItem(FBP_STORAGE_KEY);
    const fbp =
      stored ||
      `fb.1.${Date.now()}.${Math.floor(1000000000 + Math.random() * 9000000000)}`;
    window.localStorage.setItem(FBP_STORAGE_KEY, fbp);
    document.cookie = `_fbp=${encodeURIComponent(fbp)}${getCookieAttributes(7776000)}`;
    return fbp;
  } catch {
    return readCookie('_fbp');
  }
}

function getStoredEmailHash(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    return window.localStorage.getItem(EM_STORAGE_KEY) || undefined;
  } catch {
    return undefined;
  }
}

function getFbcValue(): string | undefined {
  const fromCookie = readCookie('_fbc');
  if (fromCookie) return fromCookie;
  if (typeof window === 'undefined') return undefined;
  try {
    return window.localStorage.getItem(FBC_STORAGE_KEY) || undefined;
  } catch {
    return undefined;
  }
}

function normalizeCurrency(currency?: string): string {
  const trimmed = (currency || 'PKR').trim().toUpperCase();
  return trimmed || 'PKR';
}

function isLocalhost(): boolean {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

function sendMetaCapiEvent(params: {
  eventName: 'PageView' | 'ViewContent' | 'AddToCart';
  eventId: string;
  eventSourceUrl?: string;
  customData?: Record<string, unknown>;
}): void {
  if (typeof window === 'undefined' || isLocalhost()) return;

  const payload = {
    eventName: params.eventName,
    eventId: params.eventId,
    eventSourceUrl: params.eventSourceUrl || window.location.href,
    fbp: getOrCreateFbpValue(),
    fbc: getFbcValue(),
    externalId: getOrCreateExternalId(),
    em: getStoredEmailHash(),
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
    customData: params.customData,
  };

  const jsonBody = JSON.stringify(payload);

  try {
    void fetch(CAPI_ENDPOINT, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: jsonBody,
      keepalive: true,
    }).catch(() => {
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const blob = new Blob([jsonBody], { type: 'application/json' });
        navigator.sendBeacon(CAPI_ENDPOINT, blob);
      }
    });
  } catch {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([jsonBody], { type: 'application/json' });
      navigator.sendBeacon(CAPI_ENDPOINT, blob);
    }
  }
}

/**
 * Normalizes and SHA-256 hashes a newsletter/customer email in the browser
 * so future Pixel inits and CAPI events carry `em` without storing plaintext PII.
 */
export async function setPixelEmailForMatching(rawEmail: string): Promise<void> {
  if (typeof window === 'undefined') return;
  const normalized = rawEmail.trim().toLowerCase();
  if (!normalized) return;

  try {
    if (window.crypto?.subtle) {
      const bytes = new TextEncoder().encode(normalized);
      const digest = await window.crypto.subtle.digest('SHA-256', bytes);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      window.localStorage.setItem(EM_STORAGE_KEY, hex);
    }
  } catch {
    // Ignore storage or SubtleCrypto availability failures.
  }
}

/**
 * Preserves landing ad-click attribution (`fbclid` & UTM query params)
 * across the redirect from azveria.com into Shopify Checkout.
 */
export function appendMetaAttributionToCheckoutUrl(checkoutUrl: string): string {
  if (typeof window === 'undefined') return checkoutUrl;
  try {
    const target = new URL(checkoutUrl);
    const currentParams = new URLSearchParams(window.location.search);
    const fbclid =
      currentParams.get('fbclid') || window.sessionStorage.getItem(FBCLID_SESSION_KEY);
    if (fbclid && !target.searchParams.has('fbclid')) {
      target.searchParams.set('fbclid', fbclid);
    }

    const rawUtms = window.sessionStorage.getItem(UTMS_SESSION_KEY);
    if (rawUtms) {
      const utmMap = JSON.parse(rawUtms) as Record<string, string>;
      for (const [k, v] of Object.entries(utmMap)) {
        if (v && !target.searchParams.has(k)) {
          target.searchParams.set(k, v);
        }
      }
    }

    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
      const val = currentParams.get(key);
      if (val && !target.searchParams.has(key)) {
        target.searchParams.set(key, val);
      }
    }

    return target.toString();
  } catch {
    return checkoutUrl;
  }
}

/**
 * Mirrors the initial `<head>` PageView to `/api/meta-capi`, reusing the exact
 * `eventId` generated in `<head>` so Meta deduplicates Browser and Server PageViews.
 */
export function syncInitialPageViewToCapi(): void {
  if (typeof window === 'undefined') return;
  const state = window.__azveriaInitialPageView;
  if (!state || state.capiSent) return;
  state.capiSent = true;

  window.setTimeout(() => {
    sendMetaCapiEvent({
      eventName: 'PageView',
      eventId: state.eventId,
      eventSourceUrl: state.url,
    });
  }, 50);
}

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
 * Fires a single deduplicated Meta Pixel + CAPI `PageView` for SPA route changes
 * while filtering out rapid React StrictMode double-effects.
 */
export function trackMetaPageView(routeKey: string): void {
  if (typeof window === 'undefined') return;
  const now = Date.now();
  if (routeKey === lastPageViewKey && now - lastPageViewAt < DEDUPE_WINDOW_MS) {
    return;
  }
  lastPageViewKey = routeKey;
  lastPageViewAt = now;

  const eventId = createMetaEventId('azv_pv');
  if (typeof window.fbq === 'function') {
    window.fbq('track', 'PageView', {}, { eventID: eventId });
  }
  sendMetaCapiEvent({
    eventName: 'PageView',
    eventId,
  });
}

/**
 * Fires Meta Pixel + CAPI `ViewContent` when a product view loads.
 */
export function trackMetaViewContent({
  contentId,
  value,
  currency,
}: MetaViewContentParams): void {
  if (typeof window === 'undefined') return;
  const numericId = extractShopifyNumericId(contentId);
  if (!numericId) return;

  const now = Date.now();
  if (numericId === lastViewContentKey && now - lastViewContentAt < DEDUPE_WINDOW_MS) {
    return;
  }
  lastViewContentKey = numericId;
  lastViewContentAt = now;

  const eventId = createMetaEventId('azv_vc');
  const customData = {
    content_ids: [numericId],
    content_type: 'product',
    value: Number.isFinite(value) ? Number(value) : 0,
    currency: normalizeCurrency(currency),
  };

  if (typeof window.fbq === 'function') {
    window.fbq('track', 'ViewContent', customData, { eventID: eventId });
  }
  sendMetaCapiEvent({
    eventName: 'ViewContent',
    eventId,
    customData,
  });
}

/**
 * Fires Meta Pixel + CAPI `AddToCart` when a user clicks Add to Bag / Cart.
 */
export function trackMetaAddToCart({
  contentId,
  value,
  currency,
  numItems,
}: MetaAddToCartParams): void {
  if (typeof window === 'undefined') return;
  const numericId = extractShopifyNumericId(contentId);
  if (!numericId) return;

  const eventId = createMetaEventId('azv_atc');
  const customData = {
    content_ids: [numericId],
    content_type: 'product',
    value: Number.isFinite(value) ? Number(value) : 0,
    currency: normalizeCurrency(currency),
    num_items: Math.max(1, Math.floor(numItems)),
  };

  if (typeof window.fbq === 'function') {
    window.fbq('track', 'AddToCart', customData, { eventID: eventId });
  }
  sendMetaCapiEvent({
    eventName: 'AddToCart',
    eventId,
    customData,
  });
}
