import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS } from '../data/catalog';
import { calculateCartPricing } from '../services/shopifyCart';
import type {
  ActivePage,
  CartItem,
  CartPricingSummary,
  MetalFinish,
  Product,
  ProductCategory,
} from '../types/store';

interface ToastState {
  id: number;
  message: string;
}

interface ParsedRoute {
  page: ActivePage;
  category: ProductCategory | 'All';
  productSlug: string | null;
}

const CATEGORY_FROM_SLUG: Record<string, ProductCategory> = {
  necklace: 'Necklace',
  bracelet: 'Bracelet',
  earrings: 'Earrings',
  rings: 'Rings',
};

function parseHashRoute(): ParsedRoute {
  const hash = window.location.hash.replace(/^#/, '');

  const productMatch = hash.match(/^\/product\/([a-z0-9-]+)$/i);
  if (productMatch && PRODUCTS.some((p) => p.slug === productMatch[1])) {
    return { page: 'product', category: 'All', productSlug: productMatch[1] };
  }

  const collectionMatch = hash.match(/^\/collection(?:\/([a-z]+))?$/i);
  if (collectionMatch) {
    const catSlug = collectionMatch[1]?.toLowerCase() ?? '';
    return {
      page: 'collection',
      category: CATEGORY_FROM_SLUG[catSlug] ?? 'All',
      productSlug: null,
    };
  }

  if (/^\/bestsellers$/i.test(hash)) {
    return { page: 'bestsellers', category: 'All', productSlug: null };
  }

  if (/^\/about$/i.test(hash)) {
    return { page: 'about', category: 'All', productSlug: null };
  }

  return { page: 'home', category: 'All', productSlug: null };
}

interface StoreContextValue {
  cart: CartItem[];
  wishlistIds: string[];
  pricing: CartPricingSummary;
  totalBagCount: number;
  activePage: ActivePage;
  selectedCollectionCategory: ProductCategory | 'All';
  activeProductSlug: string | null;
  isCartOpen: boolean;
  isWishlistOpen: boolean;
  isSearchOpen: boolean;
  quickViewProduct: Product | null;
  activeSupportTopic: string | null;
  toast: ToastState | null;
  navigateHome: () => void;
  navigateCollection: (category?: ProductCategory | 'All') => void;
  navigateBestSellers: () => void;
  navigateAbout: () => void;
  setSelectedCollectionCategory: (category: ProductCategory | 'All') => void;
  openCart: () => void;
  closeCart: () => void;
  openWishlist: () => void;
  closeWishlist: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  openProductPage: (slug: string) => void;
  closeProductPage: () => void;
  openSupportTopic: (topicKey: string) => void;
  closeSupportTopic: () => void;
  addToCart: (
    product: Product,
    options?: {
      quantity?: number;
      finish?: MetalFinish;
      size?: string;
      color?: string;
      image?: string;
      openDrawer?: boolean;
    }
  ) => void;
  updateQuantity: (lineId: string, delta: number) => void;
  removeFromCart: (lineId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string, productName?: string) => void;
  isWishlisted: (productId: string) => boolean;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = 'azveria_cart_v1';
const WISHLIST_STORAGE_KEY = 'azveria_wishlist_v1';

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved) as CartItem[];
      return parsed
        .map((item) => {
          const matched = PRODUCTS.find((p) => p.id === item.productId);
          if (!matched || matched.inStock === false) return null;
          return {
            ...item,
            shopifyVariantId: matched.shopifyVariantId,
            name: matched.name,
            unitPrice: matched.price,
            originalPrice: matched.originalPrice,
          };
        })
        .filter((x): x is CartItem => x !== null);
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const initialRoute = parseHashRoute();
  const [activePage, setActivePage] = useState<ActivePage>(initialRoute.page);
  const [selectedCollectionCategory, setSelectedCollectionCategoryState] = useState<
    ProductCategory | 'All'
  >(initialRoute.category);
  const [activeProductSlug, setActiveProductSlug] = useState<string | null>(
    initialRoute.productSlug
  );
  const [previousPage, setPreviousPage] = useState<Exclude<ActivePage, 'product'>>('home');

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [activeSupportTopic, setActiveSupportTopic] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHashRoute();
      setActivePage(parsed.page);
      setActiveProductSlug(parsed.productSlug);
      if (parsed.page === 'collection') {
        setSelectedCollectionCategoryState(parsed.category);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const showToast = (message: string) => {
    const id = Date.now();
    setToast({ id, message });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3200);
  };

  const pricing = useMemo(() => calculateCartPricing(cart), [cart]);
  const totalBagCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const pushRoute = (hashPath: string) => {
    if (window.location.hash !== `#${hashPath}`) {
      window.history.pushState(null, '', `#${hashPath}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateHome = () => {
    setActiveProductSlug(null);
    setActivePage('home');
    pushRoute('/');
  };

  const navigateCollection = (category: ProductCategory | 'All' = 'All') => {
    setActiveProductSlug(null);
    setSelectedCollectionCategoryState(category);
    setActivePage('collection');
    const suffix = category === 'All' ? '' : `/${category.toLowerCase()}`;
    pushRoute(`/collection${suffix}`);
  };

  const navigateBestSellers = () => {
    setActiveProductSlug(null);
    setActivePage('bestsellers');
    pushRoute('/bestsellers');
  };

  const navigateAbout = () => {
    setActiveProductSlug(null);
    setActivePage('about');
    pushRoute('/about');
  };

  const setSelectedCollectionCategory = (category: ProductCategory | 'All') => {
    setSelectedCollectionCategoryState(category);
    if (activePage === 'collection') {
      const suffix = category === 'All' ? '' : `/${category.toLowerCase()}`;
      window.history.replaceState(null, '', `#/collection${suffix}`);
    }
  };

  const openProductPage = (slug: string) => {
    if (activePage !== 'product') {
      setPreviousPage(activePage);
    }
    setQuickViewProduct(null);
    setIsSearchOpen(false);
    setIsWishlistOpen(false);
    setActiveProductSlug(slug);
    setActivePage('product');
    pushRoute(`/product/${slug}`);
  };

  const closeProductPage = () => {
    setActiveProductSlug(null);
    setActivePage(previousPage);
    const hashMap: Record<Exclude<ActivePage, 'product'>, string> = {
      home: '/',
      collection:
        selectedCollectionCategory === 'All'
          ? '/collection'
          : `/collection/${selectedCollectionCategory.toLowerCase()}`,
      bestsellers: '/bestsellers',
      about: '/about',
    };
    window.history.replaceState(null, '', `#${hashMap[previousPage]}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart: StoreContextValue['addToCart'] = (product, options) => {
    if (product.inStock === false) {
      showToast(`"${product.name}" is currently out of stock.`);
      return;
    }
    const finish = options?.finish ?? product.availableFinishes[0];
    const size = options?.size ?? product.availableSizes[0];
    const color = options?.color ?? product.availableColors?.[0]?.name;
    const itemImage = options?.image ?? product.image;
    const quantity = options?.quantity ?? 1;
    const openDrawer = options?.openDrawer ?? true;
    const lineId = `${product.id}__${finish}__${size}${color ? `__${color}` : ''}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.lineId === lineId);
      if (existing) {
        return prev.map((item) =>
          item.lineId === lineId ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          lineId,
          productId: product.id,
          shopifyVariantId: product.shopifyVariantId,
          name: product.name,
          category: product.category,
          image: itemImage,
          unitPrice: product.price,
          originalPrice: product.originalPrice,
          quantity,
          selectedFinish: finish,
          selectedSize: size,
          selectedColor: color,
        },
      ];
    });

    showToast(`Added "${product.name}" to your bag`);
    if (openDrawer) {
      setIsCartOpen(true);
    }
  };

  const updateQuantity = (lineId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.lineId === lineId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (lineId: string) => {
    setCart((prev) => prev.filter((item) => item.lineId !== lineId));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string, productName?: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        if (productName) showToast(`Removed "${productName}" from wishlist`);
        return prev.filter((id) => id !== productId);
      }
      if (productName) showToast(`Saved "${productName}" to wishlist`);
      return [...prev, productId];
    });
  };

  const isWishlisted = (productId: string) => wishlistIds.includes(productId);

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlistIds,
        pricing,
        totalBagCount,
        activePage,
        selectedCollectionCategory,
        activeProductSlug,
        isCartOpen,
        isWishlistOpen,
        isSearchOpen,
        quickViewProduct,
        activeSupportTopic,
        toast,
        navigateHome,
        navigateCollection,
        navigateBestSellers,
        navigateAbout,
        setSelectedCollectionCategory,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        openWishlist: () => setIsWishlistOpen(true),
        closeWishlist: () => setIsWishlistOpen(false),
        openSearch: () => setIsSearchOpen(true),
        closeSearch: () => setIsSearchOpen(false),
        openQuickView: (product) => setQuickViewProduct(product),
        closeQuickView: () => setQuickViewProduct(null),
        openProductPage,
        closeProductPage,
        openSupportTopic: (topicKey) => setActiveSupportTopic(topicKey),
        closeSupportTopic: () => setActiveSupportTopic(null),
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
