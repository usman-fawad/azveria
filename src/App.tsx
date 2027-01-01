import React, { Suspense, lazy, useEffect } from 'react';
import { AnnouncementBar } from './components/AnnouncementBar';
import { CartDrawer } from './components/CartDrawer';
import { CelineCollectionSection } from './components/CelineCollectionSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductLooksSection } from './components/ProductLooksSection';
import { TrustBadgesSection } from './components/TrustBadgesSection';
import { StoreProvider, useStore } from './context/StoreContext';
import {
  loadAboutUsPage,
  loadCatalogPageView,
  loadProductDetailView,
  loadQuickViewModal,
  loadSearchOverlay,
  loadSupportInfoModal,
  loadWishlistDrawer,
  prefetchPrimaryRouteChunks,
} from './services/routePrefetch';

const AboutUsPage = lazy(() =>
  loadAboutUsPage().then((m) => ({ default: m.AboutUsPage }))
);
const CatalogPageView = lazy(() =>
  loadCatalogPageView().then((m) => ({ default: m.CatalogPageView }))
);
const ProductDetailView = lazy(() =>
  loadProductDetailView().then((m) => ({ default: m.ProductDetailView }))
);
const QuickViewModal = lazy(() =>
  loadQuickViewModal().then((m) => ({ default: m.QuickViewModal }))
);
const SearchOverlay = lazy(() =>
  loadSearchOverlay().then((m) => ({ default: m.SearchOverlay }))
);
const SupportInfoModal = lazy(() =>
  loadSupportInfoModal().then((m) => ({ default: m.SupportInfoModal }))
);
const WishlistDrawer = lazy(() =>
  loadWishlistDrawer().then((m) => ({ default: m.WishlistDrawer }))
);

const PageSuspenseFallback: React.FC = () => (
  <main className="bg-[#FAF8F3] flex-1 min-h-[60vh]" aria-busy="true" />
);

const StorefrontContent: React.FC = () => {
  const {
    activePage,
    toast,
    navigateCollection,
  } = useStore();

  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const idleId = w.requestIdleCallback(prefetchPrimaryRouteChunks, { timeout: 400 });
      return () => w.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(prefetchPrimaryRouteChunks, 250);
    return () => window.clearTimeout(timer);
  }, []);

  const renderMainContent = () => {
    if (activePage === 'product') {
      return (
        <Suspense fallback={<PageSuspenseFallback />}>
          <ProductDetailView />
        </Suspense>
      );
    }
    if (activePage === 'about') {
      return (
        <Suspense fallback={<PageSuspenseFallback />}>
          <AboutUsPage />
        </Suspense>
      );
    }
    if (activePage === 'collection' || activePage === 'bestsellers') {
      return (
        <Suspense fallback={<PageSuspenseFallback />}>
          <CatalogPageView mode={activePage} />
        </Suspense>
      );
    }

    return (
      <main className="flex-1">
        <HeroSection onExploreCollection={() => navigateCollection('All')} />

        <CelineCollectionSection
          onViewCollectionPage={() => navigateCollection('All')}
        />

        <ProductLooksSection />

        <TrustBadgesSection />
      </main>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#171717]">
      <AnnouncementBar onExploreSale={() => navigateCollection('All')} />

      <Header />

      {renderMainContent()}

      <Footer />

      {/* Interactive Drawers & Modals */}
      <CartDrawer />
      <Suspense fallback={null}>
        <WishlistDrawer />
        <SearchOverlay />
        <QuickViewModal />
        <SupportInfoModal />
      </Suspense>

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#171717] text-white text-[12.5px] font-medium shadow-xl border border-[#C5A46D]/40 animate-fade-slide-up whitespace-nowrap"
        >
          {toast.message}
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <StoreProvider>
      <StorefrontContent />
    </StoreProvider>
  );
}

export default App;
