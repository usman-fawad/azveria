let routesPrefetched = false;

export const loadAboutUsPage = () => import('../components/AboutUsPage');
export const loadCatalogPageView = () => import('../components/CatalogPageView');
export const loadProductDetailView = () => import('../components/ProductDetailView');
export const loadQuickViewModal = () => import('../components/QuickViewModal');
export const loadSearchOverlay = () => import('../components/SearchOverlay');
export const loadSupportInfoModal = () => import('../components/SupportInfoModal');
export const loadWishlistDrawer = () => import('../components/WishlistDrawer');

/**
 * Warms primary product & collection chunks once so navigating to PDP, Quick View,
 * or Catalog opens without Suspense loading delays.
 */
export function prefetchPrimaryRouteChunks(): void {
  if (routesPrefetched) return;
  routesPrefetched = true;
  void loadProductDetailView();
  void loadQuickViewModal();
  void loadCatalogPageView();
}
