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

export interface ShopifyMoney {
  amount: string;
  currencyCode: string;
}

export interface ShopifyCartLineNode {
  id: string;
  quantity: number;
  attributes: Array<{ key: string; value: string }>;
  cost: {
    totalAmount: ShopifyMoney;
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
      productType: string;
      featuredImage: { url: string; altText?: string | null } | null;
    };
  };
}

export interface ShopifyCartData {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  note?: string | null;
  cost: {
    subtotalAmount: ShopifyMoney;
    totalAmount: ShopifyMoney;
  };
  lines: {
    nodes: ShopifyCartLineNode[];
  };
}

interface RawShopifyProductNode {
  id: string;
  title: string;
  handle: string;
  productType: string;
  tags: string[];
  description: string;
  descriptionHtml: string;
  availableForSale: boolean;
  featuredImage: { url: string; altText?: string | null } | null;
  images: { nodes: Array<{ url: string; altText?: string | null }> };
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
      image: { url: string; altText?: string | null } | null;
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

interface RawCatalogResponse {
  shop?: {
    name?: string;
    paymentSettings?: { currencyCode?: string };
  };
  collections?: { nodes: RawShopifyCollectionNode[] };
  products?: { nodes: RawShopifyProductNode[] };
  error?: string;
}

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
    descriptionHtml: raw.descriptionHtml,
    materials: description || DEFAULT_PRODUCT_MATERIALS,
    dimensions: DEFAULT_PRODUCT_DIMENSIONS,
    careInstructions: DEFAULT_PRODUCT_CARE,
    availableFinishes: ['18K Gold Vermeil'],
    availableSizes: sizeOpt?.values ?? ['One Size'],
  };
}

function extractApiErrorMessage(data: unknown, fallback: string): string {
  if (!data || typeof data !== 'object') return fallback;
  const err = (data as { error?: unknown; message?: unknown }).error;
  if (typeof err === 'string' && err.trim()) return err;
  if (err && typeof err === 'object') {
    const nested = (err as { message?: unknown; code?: unknown }).message;
    if (typeof nested === 'string' && nested.trim()) return nested;
    const code = (err as { code?: unknown }).code;
    if (typeof code === 'string' && code.trim()) return `${fallback} (${code})`;
  }
  const msg = (data as { message?: unknown }).message;
  if (typeof msg === 'string' && msg.trim()) return msg;
  return fallback;
}

/**
 * Fetches live Shopify products & collections via server-side /api/shopify.
 */
export async function fetchShopifyCatalog(): Promise<{
  products: Product[];
  collections: ShopifyCollection[];
  currencyCode: string;
}> {
  const res = await fetch('/api/shopify', {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  let data: RawCatalogResponse = {};
  try {
    data = (await res.json()) as RawCatalogResponse;
  } catch {
    throw new Error('Unable to load products from Shopify right now.');
  }

  if (!res.ok) {
    throw new Error(extractApiErrorMessage(data, 'Unable to load products from Shopify.'));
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

  return { products, collections, currencyCode };
}

async function postShopifyAction(
  payload: Record<string, unknown>
): Promise<{ cart: ShopifyCartData | null }> {
  const res = await fetch('/api/shopify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  let data: { cart?: ShopifyCartData | null; error?: string } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    throw new Error('Unexpected response from Shopify service.');
  }

  if (!res.ok) {
    throw new Error(extractApiErrorMessage(data, 'Shopify cart request failed.'));
  }

  return { cart: data.cart ?? null };
}

export async function fetchShopifyCart(cartId: string): Promise<ShopifyCartData | null> {
  const { cart } = await postShopifyAction({ action: 'cartGet', cartId });
  return cart;
}

export async function createShopifyCart(
  lines: Array<{
    merchandiseId: string;
    quantity: number;
    attributes?: Array<{ key: string; value: string }>;
  }>,
  note = 'AZVERIA order with complimentary expedited shipping.'
): Promise<ShopifyCartData> {
  const { cart } = await postShopifyAction({ action: 'cartCreate', lines, note });
  if (!cart) {
    throw new Error('Shopify did not return a cart.');
  }
  return cart;
}

export async function addShopifyCartLines(
  cartId: string,
  lines: Array<{
    merchandiseId: string;
    quantity: number;
    attributes?: Array<{ key: string; value: string }>;
  }>
): Promise<ShopifyCartData> {
  const { cart } = await postShopifyAction({ action: 'cartLinesAdd', cartId, lines });
  if (!cart) {
    throw new Error('Shopify did not return an updated cart.');
  }
  return cart;
}

export async function updateShopifyCartLines(
  cartId: string,
  lines: Array<{ id: string; quantity: number }>
): Promise<ShopifyCartData> {
  const { cart } = await postShopifyAction({ action: 'cartLinesUpdate', cartId, lines });
  if (!cart) {
    throw new Error('Shopify did not return an updated cart.');
  }
  return cart;
}

export async function removeShopifyCartLines(
  cartId: string,
  lineIds: string[]
): Promise<ShopifyCartData> {
  const { cart } = await postShopifyAction({ action: 'cartLinesRemove', cartId, lineIds });
  if (!cart) {
    throw new Error('Shopify did not return an updated cart.');
  }
  return cart;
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
      category: matchedProduct?.category ?? merch.product.productType ?? 'Collection',
      image:
        merch.image?.url ||
        merch.product.featuredImage?.url ||
        matchedProduct?.image ||
        '/images/brand/azveria-logo.png',
      unitPrice,
      originalPrice,
      currencyCode: line.cost?.amountPerQuantity?.currencyCode || merch.price?.currencyCode || 'PKR',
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
