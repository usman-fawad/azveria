import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  addShopifyCartLines,
  calculateCartPricing,
  createShopifyCart,
  fetchShopifyCart,
  fetchShopifyCatalog,
  mapShopifyCartToItems,
  readCachedCatalog,
  removeShopifyCartLines,
  updateShopifyCartLines,
  type ShopifyCartData,
  type ShopifyCartLineNode,
} from '../services/shopifyCart';
import {
  syncInitialPageViewToCapi,
  trackMetaAddToCart,
  trackMetaPageView,
} from '../services/metaPixel';
import type {
  ActivePage,
  CartItem,
  CartPricingSummary,
  MetalFinish,
  Product,
  ProductCategory,
  ProductVariant,
  ShopifyCollection,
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
  necklaces: 'Necklace',
  bracelet: 'Bracelet',
  bracelets: 'Bracelet',
  earrings: 'Earrings',
  earring: 'Earrings',
  rings: 'Rings',
  ring: 'Rings',
};

function parseHashRoute(): ParsedRoute {
  const hash = window.location.hash.replace(/^#/, '');

  const productMatch = hash.match(/^\/product\/([a-z0-9-]+)$/i);
  if (productMatch) {
    return { page: 'product', category: 'All', productSlug: productMatch[1] };
  }

  const collectionMatch = hash.match(/^\/collection(?:\/([a-z0-9-]+))?$/i);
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

interface AddToCartOptions {
  variantId?: string;
  quantity?: number;
  finish?: MetalFinish;
  size?: string;
  color?: string;
  image?: string;
  openDrawer?: boolean;
}

interface StoreContextValue {
  products: Product[];
  collections: ShopifyCollection[];
  currencyCode: string;
  isCatalogLoading: boolean;
  catalogError: string | null;
  reloadCatalog: () => Promise<void>;
  cart: CartItem[];
  checkoutUrl: string | null;
  isCartMutating: boolean;
  mutatingLineId: string | null;
  cartError: string | null;
  clearCartError: () => void;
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
  addToCart: (product: Product, options?: AddToCartOptions) => Promise<boolean>;
  updateQuantity: (lineId: string, delta: number) => Promise<void>;
  removeFromCart: (lineId: string) => Promise<void>;
  flushPendingCartAndGetCheckoutUrl: () => Promise<string | null>;
  clearCart: () => void;
  toggleWishlist: (productId: string, productName?: string) => void;
  isWishlisted: (productId: string) => boolean;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const SHOPIFY_CART_ID_KEY = 'azveria_shopify_cart_id_v1';
const SHOPIFY_CART_SNAPSHOT_KEY = 'azveria_shopify_cart_snapshot_v1';
const WISHLIST_STORAGE_KEY = 'azveria_wishlist_v1';
const QUANTITY_DEBOUNCE_MS = 220;

function saveCartCache(cart: ShopifyCartData | null): void {
  try {
    if (cart?.id) {
      localStorage.setItem(SHOPIFY_CART_ID_KEY, cart.id);
      localStorage.setItem(SHOPIFY_CART_SNAPSHOT_KEY, JSON.stringify(cart));
    } else {
      localStorage.removeItem(SHOPIFY_CART_ID_KEY);
      localStorage.removeItem(SHOPIFY_CART_SNAPSHOT_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

function loadCartId(): string | null {
  try {
    return localStorage.getItem(SHOPIFY_CART_ID_KEY);
  } catch {
    return null;
  }
}

function loadCartSnapshot(): ShopifyCartData | null {
  try {
    const raw = localStorage.getItem(SHOPIFY_CART_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ShopifyCartData;
    return parsed?.id ? parsed : null;
  } catch {
    return null;
  }
}

function buildOptimisticLine(
  product: Product,
  chosenVariant: ProductVariant | undefined,
  merchandiseId: string,
  quantity: number,
  color: string | undefined,
  imageUrl: string
): ShopifyCartLineNode {
  const unitPrice = chosenVariant?.price ?? product.price;
  const originalPrice = chosenVariant?.originalPrice ?? product.originalPrice;
  const curr = chosenVariant?.currencyCode ?? product.currencyCode ?? 'PKR';

  return {
    id: `optimistic:${merchandiseId}:${Date.now()}`,
    quantity,
    attributes: color ? [{ key: 'Color', value: color }] : [],
    cost: {
      amountPerQuantity: { amount: String(unitPrice), currencyCode: curr },
      compareAtAmountPerQuantity:
        originalPrice > unitPrice
          ? { amount: String(originalPrice), currencyCode: curr }
          : null,
    },
    merchandise: {
      id: merchandiseId,
      title: chosenVariant?.title ?? 'Default Title',
      availableForSale: true,
      price: { amount: String(unitPrice), currencyCode: curr },
      compareAtPrice:
        originalPrice > unitPrice
          ? { amount: String(originalPrice), currencyCode: curr }
          : null,
      image: { url: imageUrl },
      selectedOptions: chosenVariant?.selectedOptions ?? [],
      product: {
        id: product.id,
        title: product.name,
        handle: product.slug,
        featuredImage: { url: product.image },
      },
    },
  };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialCache = useMemo(() => readCachedCatalog(), []);

  const [products, setProducts] = useState<Product[]>(() => initialCache?.products ?? []);
  const [collections, setCollections] = useState<ShopifyCollection[]>(
    () => initialCache?.collections ?? []
  );
  const [currencyCode, setCurrencyCode] = useState<string>(
    () => initialCache?.currencyCode ?? 'PKR'
  );
  const [isCatalogLoading, setIsCatalogLoading] = useState<boolean>(!initialCache);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [shopifyCart, setShopifyCart] = useState<ShopifyCartData | null>(() =>
    loadCartSnapshot()
  );
  const [isCartMutating, setIsCartMutating] = useState<boolean>(false);
  const [mutatingLineId, setMutatingLineId] = useState<string | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);

  const cartIdRef = useRef<string | null>(loadCartId());
  const confirmedCartRef = useRef<ShopifyCartData | null>(shopifyCart);
  const pendingQtyUpdatesRef = useRef<Map<string, number>>(new Map());
  const debounceTimerRef = useRef<number | null>(null);
  const cartMutationQueueRef = useRef<Promise<ShopifyCartData | null>>(Promise.resolve(shopifyCart));
  const hasProductsRef = useRef<boolean>(Boolean(initialCache?.products?.length));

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

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({ id, message });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3200);
  }, []);

  const syncCartState = useCallback((nextCart: ShopifyCartData | null) => {
    confirmedCartRef.current = nextCart;
    setShopifyCart(nextCart);
    cartIdRef.current = nextCart?.id ?? null;
    saveCartCache(nextCart);
  }, []);

  const enqueueCartTask = useCallback(
    (task: () => Promise<ShopifyCartData | null>): Promise<ShopifyCartData | null> => {
      const next = cartMutationQueueRef.current.then(task, task);
      cartMutationQueueRef.current = next;
      return next;
    },
    []
  );

  const reloadCatalog = useCallback(async (force = false) => {
    if (!hasProductsRef.current) {
      setIsCatalogLoading(true);
    }
    setCatalogError(null);
    try {
      const result = await fetchShopifyCatalog(force);
      hasProductsRef.current = result.products.length > 0;
      setProducts(result.products);
      setCollections(result.collections);
      setCurrencyCode(result.currencyCode);
    } catch (err) {
      if (!hasProductsRef.current) {
        setCatalogError(
          err instanceof Error ? err.message : 'Unable to load products from Shopify.'
        );
      }
    } finally {
      setIsCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void reloadCatalog(false);
  }, [reloadCatalog]);

  useEffect(() => {
    const existingCartId = cartIdRef.current;
    if (!existingCartId) return;

    let cancelled = false;
    fetchShopifyCart(existingCartId)
      .then((remoteCart) => {
        if (cancelled) return;
        if (remoteCart && remoteCart.id) {
          syncCartState(remoteCart);
        } else {
          syncCartState(null);
        }
      })
      .catch(() => {
        // Keep snapshot for retry if temporary network hiccup
      });

    return () => {
      cancelled = true;
    };
  }, [syncCartState]);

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

  const activeRouteKey =
    activePage === 'product'
      ? `product:${activeProductSlug ?? ''}`
      : activePage === 'collection'
        ? `collection:${selectedCollectionCategory}`
        : activePage;
  const lastTrackedRouteRef = useRef<string>(activeRouteKey);

  useEffect(() => {
    syncInitialPageViewToCapi();
  }, []);

  useEffect(() => {
    if (lastTrackedRouteRef.current !== activeRouteKey) {
      lastTrackedRouteRef.current = activeRouteKey;
      trackMetaPageView(activeRouteKey);
    }
  }, [activeRouteKey]);

  useEffect(() => {
    if (activePage === 'product' && activeProductSlug) {
      const matched = products.find((p) => p.slug === activeProductSlug);
      document.title = matched ? `${matched.name} — AZVERIA` : 'AZVERIA';
    } else if (activePage === 'collection') {
      document.title =
        selectedCollectionCategory === 'All'
          ? 'The Signature Collection — AZVERIA'
          : `${selectedCollectionCategory} — AZVERIA`;
    } else if (activePage === 'bestsellers') {
      document.title = 'Best Sellers — AZVERIA';
    } else if (activePage === 'about') {
      document.title = 'About Us — AZVERIA';
    } else {
      document.title = 'AZVERIA';
    }
  }, [activePage, activeProductSlug, selectedCollectionCategory, products]);

  const flushPendingCartSync = useCallback(async (): Promise<ShopifyCartData | null> => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    return enqueueCartTask(async () => {
      const pendingEntries = Array.from(pendingQtyUpdatesRef.current.entries());
      const currentCartId = cartIdRef.current;
      if (pendingEntries.length === 0 || !currentCartId) {
        return confirmedCartRef.current;
      }

      pendingQtyUpdatesRef.current.clear();

      const linesToRemove = pendingEntries
        .filter(([, qty]) => qty <= 0)
        .map(([id]) => id);
      const linesToUpdate = pendingEntries
        .filter(([, qty]) => qty > 0)
        .map(([id, quantity]) => ({ id, quantity }));

      setIsCartMutating(true);
      setCartError(null);
      try {
        let latestCart = confirmedCartRef.current;
        if (linesToRemove.length > 0) {
          latestCart = await removeShopifyCartLines(currentCartId, linesToRemove);
        }
        if (linesToUpdate.length > 0) {
          latestCart = await updateShopifyCartLines(currentCartId, linesToUpdate);
        }
        syncCartState(latestCart);
        return latestCart;
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Unable to sync cart updates with Shopify.';
        setCartError(msg);
        showToast(msg);
        if (confirmedCartRef.current) {
          setShopifyCart(confirmedCartRef.current);
        }
        return confirmedCartRef.current;
      } finally {
        setIsCartMutating(false);
        setMutatingLineId(null);
      }
    });
  }, [enqueueCartTask, showToast, syncCartState]);

  const cart = useMemo(
    () => mapShopifyCartToItems(shopifyCart, products),
    [shopifyCart, products]
  );

  const pricing = useMemo(
    () => calculateCartPricing(cart, currencyCode),
    [cart, currencyCode]
  );

  const totalBagCount = useMemo(
    () => shopifyCart?.totalQuantity ?? cart.reduce((sum, item) => sum + item.quantity, 0),
    [shopifyCart?.totalQuantity, cart]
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

  const addToCart: StoreContextValue['addToCart'] = async (product, options) => {
    const chosenVariant =
      (options?.variantId && product.variants?.find((v) => v.id === options.variantId)) ||
      product.variants?.find((v) => v.id === product.shopifyVariantId) ||
      product.variants?.[0];

    const isAvailable = chosenVariant
      ? chosenVariant.availableForSale
      : product.inStock !== false;

    if (!isAvailable) {
      showToast(`"${product.name}" is currently out of stock.`);
      return false;
    }

    const merchandiseId = chosenVariant?.id || product.shopifyVariantId;
    if (!merchandiseId) {
      showToast('This product is not yet available for checkout.');
      return false;
    }

    const quantity = Math.max(1, options?.quantity ?? 1);
    const openDrawer = options?.openDrawer ?? true;
    const unitPrice = chosenVariant?.price ?? product.price;
    const itemCurrency = chosenVariant?.currencyCode ?? product.currencyCode ?? currencyCode;
    const imageUrl = options?.image ?? chosenVariant?.image ?? product.image;
    const attributes: Array<{ key: string; value: string }> = [];
    if (options?.color) {
      attributes.push({ key: 'Color', value: options.color });
    }
    const linePayload = [
      attributes.length > 0
        ? { merchandiseId, quantity, attributes }
        : { merchandiseId, quantity },
    ];

    trackMetaAddToCart({
      contentId: merchandiseId,
      value: unitPrice * quantity,
      currency: itemCurrency,
      numItems: quantity,
    });

    // Optimistic zero-latency drawer + cart preview
    setCartError(null);
    setShopifyCart((prev) => {
      const existingNodes = prev?.lines?.nodes ?? [];
      const matchingIdx = existingNodes.findIndex(
        (l) =>
          l.merchandise.id === merchandiseId &&
          (l.attributes.find((a) => a.key === 'Color')?.value ?? '') === (options?.color ?? '')
      );
      const nextNodes =
        matchingIdx >= 0
          ? existingNodes.map((l, idx) =>
              idx === matchingIdx ? { ...l, quantity: l.quantity + quantity } : l
            )
          : [
              ...existingNodes,
              buildOptimisticLine(
                product,
                chosenVariant,
                merchandiseId,
                quantity,
                options?.color,
                imageUrl
              ),
            ];
      const nextTotal = nextNodes.reduce((sum, l) => sum + l.quantity, 0);
      return {
        id: prev?.id ?? '',
        checkoutUrl: prev?.checkoutUrl ?? '',
        totalQuantity: nextTotal,
        cost: prev?.cost ?? {
          subtotalAmount: { amount: '0', currencyCode: product.currencyCode ?? 'PKR' },
        },
        lines: { nodes: nextNodes },
      };
    });

    showToast(`Added "${product.name}" to your bag`);
    if (openDrawer) {
      setIsCartOpen(true);
    }

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    let addSucceeded = false;
    await enqueueCartTask(async () => {
      setIsCartMutating(true);
      setMutatingLineId(product.id);
      try {
        // Flush any queued qty edits if a real cart exists
        const pendingEntries = Array.from(pendingQtyUpdatesRef.current.entries());
        const currentCartId = cartIdRef.current;
        if (pendingEntries.length > 0 && currentCartId) {
          pendingQtyUpdatesRef.current.clear();
          const updates = pendingEntries
            .filter(([, q]) => q > 0)
            .map(([id, q]) => ({ id, quantity: q }));
          if (updates.length > 0) {
            await updateShopifyCartLines(currentCartId, updates);
          }
        }

        let updatedCart: ShopifyCartData;
        if (cartIdRef.current) {
          try {
            updatedCart = await addShopifyCartLines(cartIdRef.current, linePayload);
          } catch {
            updatedCart = await createShopifyCart(linePayload);
          }
        } else {
          updatedCart = await createShopifyCart(linePayload);
        }

        syncCartState(updatedCart);
        addSucceeded = true;
        return updatedCart;
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Unable to add item to Shopify cart.';
        setCartError(msg);
        showToast(msg);
        setShopifyCart(confirmedCartRef.current);
        return confirmedCartRef.current;
      } finally {
        setIsCartMutating(false);
        setMutatingLineId(null);
      }
    });

    return addSucceeded;
  };

  const updateQuantity = async (lineId: string, delta: number) => {
    const currentLines = shopifyCart?.lines?.nodes ?? [];
    const targetLine = currentLines.find((l) => l.id === lineId);
    if (!targetLine) return;

    const nextQty = Math.max(0, targetLine.quantity + delta);

    // Optimistic update immediately
    if (shopifyCart) {
      const nextNodes =
        nextQty <= 0
          ? currentLines.filter((l) => l.id !== lineId)
          : currentLines.map((l) =>
              l.id === lineId ? { ...l, quantity: nextQty } : l
            );
      const nextTotalQuantity = nextNodes.reduce((sum, l) => sum + l.quantity, 0);
      setShopifyCart({
        ...shopifyCart,
        totalQuantity: nextTotalQuantity,
        lines: { nodes: nextNodes },
      });
    }

    if (lineId.startsWith('optimistic:') || !cartIdRef.current) {
      return;
    }

    pendingQtyUpdatesRef.current.set(lineId, nextQty);
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(() => {
      void flushPendingCartSync();
    }, QUANTITY_DEBOUNCE_MS);
  };

  const removeFromCart = async (lineId: string) => {
    if (shopifyCart) {
      const nextNodes = shopifyCart.lines.nodes.filter((l) => l.id !== lineId);
      setShopifyCart({
        ...shopifyCart,
        totalQuantity: nextNodes.reduce((sum, l) => sum + l.quantity, 0),
        lines: { nodes: nextNodes },
      });
    }

    if (lineId.startsWith('optimistic:') || !cartIdRef.current) return;

    pendingQtyUpdatesRef.current.delete(lineId);
    await flushPendingCartSync();

    await enqueueCartTask(async () => {
      const currentCartId = cartIdRef.current;
      if (!currentCartId) return confirmedCartRef.current;
      setCartError(null);
      setIsCartMutating(true);
      setMutatingLineId(lineId);
      try {
        const updatedCart = await removeShopifyCartLines(currentCartId, [lineId]);
        syncCartState(updatedCart);
        return updatedCart;
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Unable to remove item from bag.';
        setCartError(msg);
        showToast(msg);
        setShopifyCart(confirmedCartRef.current);
        return confirmedCartRef.current;
      } finally {
        setIsCartMutating(false);
        setMutatingLineId(null);
      }
    });
  };

  const flushPendingCartAndGetCheckoutUrl = useCallback(async (): Promise<string | null> => {
    const latest = await flushPendingCartSync();
    return latest?.checkoutUrl ?? confirmedCartRef.current?.checkoutUrl ?? null;
  }, [flushPendingCartSync]);

  const clearCart = () => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    pendingQtyUpdatesRef.current.clear();
    syncCartState(null);
    setCartError(null);
  };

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
        products,
        collections,
        currencyCode,
        isCatalogLoading,
        catalogError,
        reloadCatalog: () => reloadCatalog(true),
        cart,
        checkoutUrl: shopifyCart?.checkoutUrl ?? null,
        isCartMutating,
        mutatingLineId,
        cartError,
        clearCartError: () => setCartError(null),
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
        flushPendingCartAndGetCheckoutUrl,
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
