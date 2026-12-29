export type ProductCategory = 'Necklace' | 'Bracelet' | 'Earrings' | 'Rings';

export type MetalFinish = '18K Gold Vermeil' | 'Sterling Silver' | '18K Rose Gold Vermeil';

export type ActivePage = 'home' | 'collection' | 'bestsellers' | 'about' | 'product';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'top-rated';

export interface ProductColorOption {
  name: string;
  hex: string;
  image: string;
}

export interface ProductOption {
  id: string;
  name: string;
  values: string[];
}

export interface ProductVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  price: number;
  originalPrice: number;
  discountPercent: number;
  currencyCode: string;
  image?: string;
  selectedOptions: Array<{ name: string; value: string }>;
}

export interface ShopifyCollection {
  id: string;
  title: string;
  handle: string;
  description: string;
  productIds: string[];
  productHandles: string[];
}

export interface Product {
  id: string;
  slug: string;
  shopifyVariantId: string;
  name: string;
  category: ProductCategory | string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  currencyCode?: string;
  rating?: number;
  reviewCount?: number;
  image: string;
  gallery?: string[];
  video?: string;
  videoPoster?: string;
  lookVideos?: string[];
  availableColors?: ProductColorOption[];
  options?: ProductOption[];
  variants?: ProductVariant[];
  collectionHandles?: string[];
  collectionTitles?: string[];
  tags?: string[];
  badge?: string;
  inStock?: boolean;
  stockNotice?: string;
  isBestseller: boolean;
  isCelineCollection: boolean;
  shortDescription: string;
  description: string;
  descriptionHtml?: string;
  materials: string;
  dimensions: string;
  careInstructions: string;
  availableFinishes: MetalFinish[];
  availableSizes: string[];
}

export interface CartItem {
  lineId: string;
  cartLineId?: string;
  productId: string;
  shopifyVariantId: string;
  slug?: string;
  name: string;
  category: string;
  image: string;
  unitPrice: number;
  originalPrice: number;
  currencyCode?: string;
  quantity: number;
  variantTitle?: string;
  selectedOptions?: Array<{ name: string; value: string }>;
  selectedFinish?: MetalFinish;
  selectedSize?: string;
  selectedColor?: string;
}

export interface ProductLookItem {
  id: string;
  image: string;
  alt: string;
}

export interface CartPricingSummary {
  subtotal: number;
  compareAtTotal: number;
  shippingCost: number;
  totalSavingsFromCompareAt: number;
  currencyCode?: string;
}
