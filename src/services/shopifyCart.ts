import { CATALOG_QUERY } from './shopifyQueries';
import {
  DEFAULT_PRODUCT_CARE,
  DEFAULT_PRODUCT_DIMENSIONS,
  DEFAULT_PRODUCT_MATERIALS,
  SHOPIFY_HANDLE_MEDIA_EXTRAS,
} from '../data/catalog';
import type {
  CartItem,
  CartPricingSummary,
  Product,
  ProductCategory,
  ProductOption,
  ProductVariant,
  ShopifyCollection,
} from '../types/store';

const DEFAULT_STORE_DOMAIN = 'ftiqwu-sx.myshopify.com';
const DEFAULT_STOREFRONT_TOKEN = '897ca404dcb6fc0e62482783ab47b00b';
const DEFAULT_API_VERSION = '2026-10';
const CATALOG_CACHE_KEY = 'azveria_shopify_catalog_cache_v1';
const CATALOG_CACHE_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7; // 7 days SWR display window

const metaEnv =
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env ?? {};

const SHOPIFY_STORE_DOMAIN = (
  metaEnv.VITE_SHOPIFY_STORE_DOMAIN || DEFAULT_STORE_DOMAIN
)
  .trim()
  .replace(/^https?:\/\//i, '')
  .replace(/\/+$/, '');

const SHOPIFY_STOREFRONT_TOKEN = (
  metaEnv.VITE_SHOPIFY_STOREFRONT_TOKEN || DEFAULT_STOREFRONT_TOKEN
).trim();

const SHOPIFY_API_VERSION = (
  metaEnv.VITE_SHOPIFY_API_VERSION || DEFAULT_API_VERSION
).trim();

const STOREFRONT_ENDPOINT = `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;

export interface ShopifyMoney {
  amount: string;
  currencyCode: string;
}

export interface ShopifyCartLineNode {
  id: string;
  quantity: number;
  attributes: Array<{ key: string; value: string }>;
  cost: {
    amountPerQuantity: ShopifyMoney;
    compareAtAmountPerQuantity: ShopifyMoney | null;
  };
  merchandise: {
    id: string;
    title: string;
    availableForSale: boolean;
    price: ShopifyMoney;
    compareAtPrice: ShopifyMoney | null;
    image: { url: string; altText?: string | null } | null;
    selectedOptions: Array<{ name: string; value: string }>;
    product: {
      id: string;
      title: string;
      handle: string;
      featuredImage: { url: string; altText?: string | null } | null;
    };
  };
}

export interface ShopifyCartData {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: {
    subtotalAmount: ShopifyMoney;
  };
  lines: {
    nodes: ShopifyCartLineNode[];
  };
}

export interface CatalogSnapshot {
  products: Product[];
  collections: ShopifyCollection[];
  currencyCode: string;
}

interface StoredCatalogCache extends CatalogSnapshot {
  cachedAt: number;
}

interface RawShopifyProductNode {
  id: string;
  title: string;
  handle: string;
  productType: string;
  tags: string[];
  description: string;
  availableForSale: boolean;
  featuredImage: { url: string } | null;
  images: { nodes: Array<{ url: string }> };
  options: Array<{ id: string; name: string; values: string[] }>;
  ratingMetafield?: { value: string } | null;
  ratingCountMetafield?: { value: string } | null;
  variants: {
    nodes: Array<{
      id: string;
      title: string;
      availableForSale: boolean;
      price: ShopifyMoney;
      compareAtPrice: ShopifyMoney | null;
      image: { url: string } | null;
      selectedOptions: Array<{ name: string; value: string }>;
    }>;
  };
}

interface RawShopifyCollectionNode {
  id: string;
  title: string;
  handle: string;
  description: string;
  products: {
    nodes: Array<{ id: string; handle: string }>;
  };
}

interface RawCatalogData {
  shop?: {
    paymentSettings?: { currencyCode?: string };
  };
  collections?: { nodes: RawShopifyCollectionNode[] };
  products?: { nodes: RawShopifyProductNode[] };
}

const CART_FIELDS_FRAGMENT = `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost {
      subtotalAmount {
        amount
        currencyCode
      }
    }
    lines(first: 25) {
      nodes {
        id
        quantity
        attributes {
          key
          value
        }
        cost {
          amountPerQuantity {
            amount
            currencyCode
          }
          compareAtAmountPerQuantity {
            amount
            currencyCode
          }
        }
        merchandise {
          ... on ProductVariant {
            id
            title
            availableForSale
            price {
              amount
              currencyCode
            }
            compareAtPrice {
              amount
              currencyCode
            }
            image {
              url
            }
            selectedOptions {
              name
              value
            }
            product {
              id
              title
              handle
              featuredImage {
                url
              }
            }
          }
        }
      }
    }
  }
`;

const CART_GET_QUERY = `
  ${CART_FIELDS_FRAGMENT}
  query CartGet($cartId: ID!) {
    cart(id: $cartId) {
      ...CartFields
    }
  }
`;

const CART_CREATE_MUTATION = `
  ${CART_FIELDS_FRAGMENT}
  mutation CartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        ...CartFields
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_LINES_ADD_MUTATION = `
  ${CART_FIELDS_FRAGMENT}
  mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        ...CartFields
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_LINES_UPDATE_MUTATION = `
  ${CART_FIELDS_FRAGMENT}
  mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart {
        ...CartFields
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const CART_LINES_REMOVE_MUTATION = `
  ${CART_FIELDS_FRAGMENT}
  mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart {
        ...CartFields
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const COLOR_HEX_MAP: Record<string, string> = {
  pink: '#F39BB4',
  rose: '#F39BB4',
  red: '#C61A1A',
  ruby: '#C61A1A',
  white: '#EFEFEF',
  pearl: '#EFEFEF',
  gold: '#D4AF37',
  silver: '#C4C7CC',
  black: '#222222',
  emerald: '#2D6A4F',
  green: '#2D6A4F',
  blue: '#3B82F6',
  lavender: '#AE76B6',
  multicolor: 'linear-gradient(135deg, #AE76B6 0%, #F39BB4 55%, #F5F5F5 100%)',
};

const preloadedImageUrls = new Set<string>();
const warmedOrigins = new Set<string>();

/**
 * Opens an early DNS + TLS connection to external origins (e.g. checkout.azveria.com)
 * without sending an HTTP request that could prematurely trigger third-party pixels.
 */
export function warmOrigin(urlOrOrigin: string): void {
  if (typeof document === 'undefined' || !urlOrOrigin) return;
  try {
    const origin = new URL(urlOrOrigin).origin;
    if (warmedOrigins.has(origin)) return;
    warmedOrigins.add(origin);
    if (!document.querySelector(`link[rel="preconnect"][href="${origin}"]`)) {
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = origin;
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    }
  } catch {
    // Ignore invalid URL
  }
}

/**
 * Resizes Shopify CDN image URLs using `?width=` so the CDN automatically
 * delivers compact AVIF/WebP images sized to the container.
 */
export function getOptimizedShopifyImageUrl(url: string, width: number): string {
  if (!url || !url.includes('cdn.shopify.com')) return url;
  try {
    const parsed = new URL(url);
    parsed.searchParams.set('width', String(Math.round(width)));
    return parsed.toString();
  } catch {
    return url;
  }
}

export function getShopifyImageSrcSet(url: string, widths: number[]): string | undefined {
  if (!url || !url.includes('cdn.shopify.com')) return undefined;
  return widths
    .map((w) => `${getOptimizedShopifyImageUrl(url, w)} ${w}w`)
    .join(', ');
}

export function preloadImageUrl(url: string, width?: number): void {
  if (typeof window === 'undefined' || !url) return;
  const target = width ? getOptimizedShopifyImageUrl(url, width) : url;
  if (preloadedImageUrls.has(target)) return;
  preloadedImageUrls.add(target);
  const img = new Image();
  img.decoding = 'async';
  img.src = target;
}

export function preloadProductMedia(product: Product): void {
  preloadImageUrl(product.image, 960);
  if (product.gallery) {
    for (const imgUrl of product.gallery.slice(0, 4)) {
      preloadImageUrl(imgUrl, 180);
    }
  }
}

export function inferCategoryFromShopify(
  productType: string,
  title: string,
  handle: string,
  collectionHandles: string[],
  tags: string[]
): ProductCategory | string {
  const haystack = [
    productType,
    ...collectionHandles,
    ...tags,
    title,
    handle,
  ]
    .join(' ')
    .toLowerCase();

  if (haystack.includes('necklace') || haystack.includes('pendant')) return 'Necklace';
  if (haystack.includes('bracelet') || haystack.includes('bangle')) return 'Bracelet';
  if (haystack.includes('earring') || haystack.includes('stud')) return 'Earrings';
  if (haystack.includes('ring')) return 'Rings';
  return productType.trim() || 'Necklace';
}

function buildShortDescription(description: string): string {
  const trimmed = description.trim();
  if (!trimmed) return '';
  if (trimmed.length <= 150) return trimmed;
  return `${trimmed.slice(0, 147).trimEnd()}...`;
}

function extractBadge(tags: string[]): string | undefined {
  const normalized = tags.map((t) => t.toLowerCase().trim());
  if (normalized.some((t) => t.includes('trending') && t.includes('best'))) {
    return 'Trending + Best Seller';
  }
  if (normalized.some((t) => t.includes('best'))) return 'BEST SELLER';
  if (normalized.some((t) => t.includes('trending'))) return 'TRENDING ★';
  if (normalized.some((t) => t.includes('new') || t.includes('launch'))) return 'JUST LAUNCHED';
  return undefined;
}

export function getColorHexForValue(value: string): string | undefined {
  const key = value.trim().toLowerCase();
  if (COLOR_HEX_MAP[key]) return COLOR_HEX_MAP[key];
  for (const [known, hex] of Object.entries(COLOR_HEX_MAP)) {
    if (key.includes(known)) return hex;
  }
  return undefined;
}

export function isColorOptionName(optionName: string): boolean {
  const lower = optionName.trim().toLowerCase();
  return (
    lower.includes('color') ||
    lower.includes('colour') ||
    lower.includes('shade') ||
    lower.includes('finish') ||
    lower.includes('gemstone')
  );
}

export function getInitialSelectedOptions(product: Product): Record<string, string> {
  const initial: Record<string, string> = {};
  if (!product.options?.length) return initial;
  const preferredVariant =
    product.variants?.find((v) => v.availableForSale) ?? product.variants?.[0];
  for (const opt of product.options) {
    const fromVariant = preferredVariant?.selectedOptions.find(
      (so) => so.name === opt.name
    )?.value;
    initial[opt.name] = fromVariant ?? opt.values[0] ?? '';
  }
  return initial;
}

export function resolveSelectedVariant(
  product: Product,
  selectedOptions: Record<string, string>
): ProductVariant | undefined {
  if (!product.variants?.length) return undefined;
  if (!product.options?.length) return product.variants[0];
  return (
    product.variants.find((variant) =>
      product.options!.every((opt) =>
        variant.selectedOptions.some(
          (so) => so.name === opt.name && so.value === selectedOptions[opt.name]
        )
      )
    ) ?? product.variants[0]
  );
}

function transformShopifyProduct(
  raw: RawShopifyProductNode,
  collections: ShopifyCollection[],
  fallbackCurrency: string
): Product {
  const matchedCollections = collections.filter(
    (c) => c.productIds.includes(raw.id) || c.productHandles.includes(raw.handle)
  );
  const collectionHandles = matchedCollections.map((c) => c.handle);
  const collectionTitles = matchedCollections.map((c) => c.title);

  const gallerySet = new Set<string>();
  if (raw.featuredImage?.url) gallerySet.add(raw.featuredImage.url);
  for (const img of raw.images?.nodes ?? []) {
    if (img.url) gallerySet.add(img.url);
  }
  for (const variant of raw.variants?.nodes ?? []) {
    if (variant.image?.url) gallerySet.add(variant.image.url);
  }
  const gallery = Array.from(gallerySet);
  const primaryImage = raw.featuredImage?.url || gallery[0] || '/images/brand/azveria-logo.png';

  const variants: ProductVariant[] = (raw.variants?.nodes ?? []).map((v) => {
    const price = Number.parseFloat(v.price?.amount ?? '0') || 0;
    const compareAt = v.compareAtPrice ? Number.parseFloat(v.compareAtPrice.amount) : 0;
    const originalPrice = compareAt > price ? compareAt : price;
    const discountPercent =
      compareAt > price ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

    return {
      id: v.id,
      title: v.title,
      availableForSale: v.availableForSale,
      price,
      originalPrice,
      discountPercent,
      currencyCode: v.price?.currencyCode || fallbackCurrency,
      image: v.image?.url || primaryImage,
      selectedOptions: v.selectedOptions ?? [],
    };
  });

  const defaultVariant =
    variants.find((v) => v.availableForSale) ?? variants[0];

  const options: ProductOption[] = (raw.options ?? []).filter(
    (opt) => !(opt.name === 'Title' && opt.values.length === 1 && opt.values[0] === 'Default Title')
  );

  const colorOpt = options.find((opt) => isColorOptionName(opt.name));
  const availableColors = colorOpt
    ? colorOpt.values.map((val) => {
        const matchedVar = variants.find((v) =>
          v.selectedOptions.some((so) => so.name === colorOpt.name && so.value === val)
        );
        return {
          name: val,
          hex: getColorHexForValue(val) || '#D4AF37',
          image: matchedVar?.image || primaryImage,
        };
      })
    : undefined;

  const lowerHandles = collectionHandles.map((h) => h.toLowerCase());
  const lowerTags = (raw.tags ?? []).map((t) => t.toLowerCase());

  const isBestseller =
    lowerHandles.some((h) => h.includes('best')) ||
    lowerTags.some((t) => t.includes('best'));

  const isCelineCollection =
    lowerHandles.some((h) => h.includes('signature') || h.includes('celine') || h === 'frontpage') ||
    true;

  const ratingVal = raw.ratingMetafield?.value ? Number.parseFloat(raw.ratingMetafield.value) : undefined;
  const ratingCountVal = raw.ratingCountMetafield?.value
    ? Number.parseInt(raw.ratingCountMetafield.value, 10)
    : undefined;

  const mediaExtras = SHOPIFY_HANDLE_MEDIA_EXTRAS[raw.handle];
  const category = inferCategoryFromShopify(
    raw.productType,
    raw.title,
    raw.handle,
    collectionHandles,
    raw.tags ?? []
  );

  const sizeOpt = options.find((opt) => {
    const lower = opt.name.toLowerCase();
    return lower.includes('size') || lower.includes('length');
  });

  const description = (raw.description || '').trim();

  return {
    id: raw.id,
    slug: raw.handle,
    shopifyVariantId: defaultVariant?.id ?? '',
    name: raw.title,
    category,
    price: defaultVariant?.price ?? 0,
    originalPrice: defaultVariant?.originalPrice ?? defaultVariant?.price ?? 0,
    discountPercent: defaultVariant?.discountPercent ?? 0,
    currencyCode: defaultVariant?.currencyCode || fallbackCurrency,
    rating: Number.isFinite(ratingVal) ? ratingVal : undefined,
    reviewCount: Number.isFinite(ratingCountVal) ? ratingCountVal : undefined,
    image: primaryImage,
    gallery,
    video: mediaExtras?.video,
    lookVideos: mediaExtras?.lookVideos,
    availableColors,
    options,
    variants,
    collectionHandles,
    collectionTitles,
    tags: raw.tags ?? [],
    badge: extractBadge(raw.tags ?? []),
    inStock: raw.availableForSale && variants.some((v) => v.availableForSale),
    stockNotice: extractBadge(raw.tags ?? []),
    isBestseller,
    isCelineCollection,
    shortDescription: buildShortDescription(description),
    description,
    materials: description || DEFAULT_PRODUCT_MATERIALS,
    dimensions: DEFAULT_PRODUCT_DIMENSIONS,
    careInstructions: DEFAULT_PRODUCT_CARE,
    availableFinishes: ['18K Gold Vermeil'],
    availableSizes: sizeOpt?.values ?? ['One Size'],
  };
}

export function readCachedCatalog(): CatalogSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CATALOG_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredCatalogCache;
    if (
      !Array.isArray(parsed.products) ||
      parsed.products.length === 0 ||
      typeof parsed.cachedAt !== 'number' ||
      Date.now() - parsed.cachedAt > CATALOG_CACHE_MAX_AGE_MS
    ) {
      return null;
    }
    return {
      products: parsed.products,
      collections: parsed.collections ?? [],
      currencyCode: parsed.currencyCode || 'PKR',
    };
  } catch {
    return null;
  }
}

function writeCachedCatalog(snapshot: CatalogSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: StoredCatalogCache = { ...snapshot, cachedAt: Date.now() };
    localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

async function storefrontFetch<T>(
  query: string,
  variables: Record<string, unknown> = {}
): Promise<T> {
  if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN) {
    throw new Error('Shopify storefront credentials are not configured.');
  }

  const res = await fetch(STOREFRONT_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': SHOPIFY_STOREFRONT_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    throw new Error(`Unable to reach Shopify Storefront API (HTTP ${res.status}).`);
  }

  const payload = (await res.json()) as {
    data?: T;
    errors?: Array<{ message?: string }>;
  };

  if (payload.errors?.length) {
    throw new Error(payload.errors[0]?.message || 'Shopify request failed.');
  }

  if (!payload.data) {
    throw new Error('Shopify returned an empty response.');
  }

  return payload.data;
}

let inFlightCatalogPromise: Promise<CatalogSnapshot> | null = null;

type WindowWithPrefetch = Window & {
  __azveriaCatalogPrefetch?: Promise<{ data?: RawCatalogData } | null> | null;
};

/**
 * Fetches live Shopify products & collections directly via Storefront API 2026-10,
 * consuming any early <head> prefetch, deduplicating concurrent calls, and
 * caching snapshots for instant repeat loads.
 */
export async function fetchShopifyCatalog(force = false): Promise<CatalogSnapshot> {
  if (!force && inFlightCatalogPromise) {
    return inFlightCatalogPromise;
  }

  const promise = (async () => {
    let data: RawCatalogData | undefined;

    if (!force && typeof window !== 'undefined') {
      const w = window as WindowWithPrefetch;
      const prefetched = w.__azveriaCatalogPrefetch;
      w.__azveriaCatalogPrefetch = null;
      if (prefetched) {
        try {
          const json = await prefetched;
          if (json?.data?.products) {
            data = json.data;
          }
        } catch {
          // Fall back to standard storefrontFetch
        }
      }
    }

    if (!data) {
      data = await storefrontFetch<RawCatalogData>(CATALOG_QUERY);
    }

    const currencyCode = data.shop?.paymentSettings?.currencyCode || 'PKR';

    const collections: ShopifyCollection[] = (data.collections?.nodes ?? []).map((col) => ({
      id: col.id,
      title: col.title,
      handle: col.handle,
      description: col.description || '',
      productIds: (col.products?.nodes ?? []).map((p) => p.id),
      productHandles: (col.products?.nodes ?? []).map((p) => p.handle),
    }));

    const products = (data.products?.nodes ?? []).map((prod) =>
      transformShopifyProduct(prod, collections, currencyCode)
    );

    if (typeof window !== 'undefined') {
      for (const prod of products.slice(0, 4)) {
        preloadImageUrl(prod.image, 600);
      }
    }

    const snapshot: CatalogSnapshot = { products, collections, currencyCode };
    writeCachedCatalog(snapshot);
    return snapshot;
  })();

  inFlightCatalogPromise = promise;
  try {
    return await promise;
  } finally {
    if (inFlightCatalogPromise === promise) {
      inFlightCatalogPromise = null;
    }
  }
}

// Start fetching only if <head> prefetch wasn't already started
if (typeof window !== 'undefined' && !(window as WindowWithPrefetch).__azveriaCatalogPrefetch) {
  void fetchShopifyCatalog().catch(() => {
    // Handled inside StoreContext on mount
  });
}

export async function fetchShopifyCart(cartId: string): Promise<ShopifyCartData | null> {
  const data = await storefrontFetch<{ cart?: ShopifyCartData | null }>(
    CART_GET_QUERY,
    { cartId }
  );
  return data.cart ?? null;
}

export async function createShopifyCart(
  lines: Array<{
    merchandiseId: string;
    quantity: number;
    attributes?: Array<{ key: string; value: string }>;
  }>,
  note = 'AZVERIA order with complimentary expedited shipping.'
): Promise<ShopifyCartData> {
  const data = await storefrontFetch<{
    cartCreate?: {
      cart?: ShopifyCartData | null;
      userErrors?: Array<{ message: string }>;
    };
  }>(CART_CREATE_MUTATION, { input: { lines, note } });

  const userError = data.cartCreate?.userErrors?.[0]?.message;
  if (userError) throw new Error(userError);
  if (!data.cartCreate?.cart) throw new Error('Shopify did not return a cart.');
  return data.cartCreate.cart;
}

export async function addShopifyCartLines(
  cartId: string,
  lines: Array<{
    merchandiseId: string;
    quantity: number;
    attributes?: Array<{ key: string; value: string }>;
  }>
): Promise<ShopifyCartData> {
  const data = await storefrontFetch<{
    cartLinesAdd?: {
      cart?: ShopifyCartData | null;
      userErrors?: Array<{ message: string }>;
    };
  }>(CART_LINES_ADD_MUTATION, { cartId, lines });

  const userError = data.cartLinesAdd?.userErrors?.[0]?.message;
  if (userError) throw new Error(userError);
  if (!data.cartLinesAdd?.cart) throw new Error('Shopify did not return an updated cart.');
  return data.cartLinesAdd.cart;
}

export async function updateShopifyCartLines(
  cartId: string,
  lines: Array<{ id: string; quantity: number }>
): Promise<ShopifyCartData> {
  const data = await storefrontFetch<{
    cartLinesUpdate?: {
      cart?: ShopifyCartData | null;
      userErrors?: Array<{ message: string }>;
    };
  }>(CART_LINES_UPDATE_MUTATION, { cartId, lines });

  const userError = data.cartLinesUpdate?.userErrors?.[0]?.message;
  if (userError) throw new Error(userError);
  if (!data.cartLinesUpdate?.cart) throw new Error('Shopify did not return an updated cart.');
  return data.cartLinesUpdate.cart;
}

export async function removeShopifyCartLines(
  cartId: string,
  lineIds: string[]
): Promise<ShopifyCartData> {
  const data = await storefrontFetch<{
    cartLinesRemove?: {
      cart?: ShopifyCartData | null;
      userErrors?: Array<{ message: string }>;
    };
  }>(CART_LINES_REMOVE_MUTATION, { cartId, lineIds });

  const userError = data.cartLinesRemove?.userErrors?.[0]?.message;
  if (userError) throw new Error(userError);
  if (!data.cartLinesRemove?.cart) throw new Error('Shopify did not return an updated cart.');
  return data.cartLinesRemove.cart;
}

export function mapShopifyCartToItems(
  shopifyCart: ShopifyCartData | null,
  catalogProducts: Product[]
): CartItem[] {
  if (!shopifyCart?.lines?.nodes?.length) return [];

  return shopifyCart.lines.nodes.map((line) => {
    const merch = line.merchandise;
    const matchedProduct = catalogProducts.find(
      (p) => p.id === merch.product.id || p.slug === merch.product.handle
    );

    const unitPrice =
      Number.parseFloat(
        line.cost?.amountPerQuantity?.amount ?? merch.price?.amount ?? '0'
      ) || 0;
    const rawCompareAt =
      line.cost?.compareAtAmountPerQuantity?.amount ?? merch.compareAtPrice?.amount;
    const compareAt = rawCompareAt ? Number.parseFloat(rawCompareAt) : 0;
    const originalPrice = compareAt > unitPrice ? compareAt : unitPrice;

    const visibleOptions = (merch.selectedOptions ?? []).filter(
      (opt) => !(opt.name === 'Title' && opt.value === 'Default Title')
    );
    const colorAttr = line.attributes?.find(
      (a) => a.key.toLowerCase() === 'color' || isColorOptionName(a.key)
    );
    const colorOpt = visibleOptions.find((o) => isColorOptionName(o.name));

    return {
      lineId: line.id,
      cartLineId: line.id,
      productId: merch.product.id,
      shopifyVariantId: merch.id,
      slug: merch.product.handle,
      name: merch.product.title,
      category: matchedProduct?.category ?? 'Collection',
      image:
        merch.image?.url ||
        merch.product.featuredImage?.url ||
        matchedProduct?.image ||
        '/images/brand/azveria-logo.png',
      unitPrice,
      originalPrice,
      currencyCode:
        line.cost?.amountPerQuantity?.currencyCode || merch.price?.currencyCode || 'PKR',
      quantity: line.quantity,
      variantTitle: merch.title !== 'Default Title' ? merch.title : undefined,
      selectedOptions: visibleOptions,
      selectedColor: colorOpt?.value ?? colorAttr?.value,
    };
  });
}

/**
 * Computes standard cart totals with complimentary shipping and compare-at savings.
 */
export function calculateCartPricing(
  items: CartItem[],
  currencyCode = 'PKR'
): CartPricingSummary {
  let subtotal = 0;
  let compareAtTotal = 0;

  for (const item of items) {
    const qty = Math.max(0, item.quantity);
    subtotal += item.unitPrice * qty;
    compareAtTotal += Math.max(item.originalPrice, item.unitPrice) * qty;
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
    currencyCode: items[0]?.currencyCode || currencyCode,
  };
}

/**
 * Formats currency amounts consistently across cards, PDP, and cart drawer.
 */
export function formatPrice(amount: number, currencyCode = 'PKR'): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  try {
    return `${currencyCode} ${safeAmount.toLocaleString('en-US')}`;
  } catch {
    return `${currencyCode} ${safeAmount}`;
  }
}
