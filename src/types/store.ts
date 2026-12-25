export type ProductCategory = 'Necklace' | 'Bracelet' | 'Earrings' | 'Rings';

export type MetalFinish = '18K Gold Vermeil' | 'Sterling Silver' | '18K Rose Gold Vermeil';

export type ActivePage = 'home' | 'collection' | 'bestsellers' | 'about' | 'product';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'top-rated';

export interface ProductColorOption {
  name: string;
  hex: string;
  image: string;
}

export interface Product {
  id: string;
  slug: string;
  shopifyVariantId: string;
  name: string;
  category: ProductCategory;
  price: number;
  originalPrice: number;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  image: string;
  gallery?: string[];
  video?: string;
  videoPoster?: string;
  lookVideos?: string[];
  availableColors?: ProductColorOption[];
  badge?: 'TRENDING ★' | 'JUST LAUNCHED' | 'BEST SELLER' | 'Trending + Best Seller';
  inStock?: boolean;
  stockNotice?: string;
  isBestseller: boolean;
  isCelineCollection: boolean;
  shortDescription: string;
  description: string;
  materials: string;
  dimensions: string;
  careInstructions: string;
  availableFinishes: MetalFinish[];
  availableSizes: string[];
}

export interface CartItem {
  lineId: string;
  productId: string;
  shopifyVariantId: string;
  name: string;
  category: string;
  image: string;
  unitPrice: number;
  originalPrice: number;
  quantity: number;
  selectedFinish: MetalFinish;
  selectedSize: string;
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
}
