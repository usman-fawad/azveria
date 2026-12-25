import React from 'react';
import { AboutUsPage } from './components/AboutUsPage';
import { AnnouncementBar } from './components/AnnouncementBar';
import { CartDrawer } from './components/CartDrawer';
import { CatalogPageView } from './components/CatalogPageView';
import { CelineCollectionSection } from './components/CelineCollectionSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductDetailView } from './components/ProductDetailView';
import { ProductLooksSection } from './components/ProductLooksSection';
import { QuickViewModal } from './components/QuickViewModal';
import { SearchOverlay } from './components/SearchOverlay';
import { SupportInfoModal } from './components/SupportInfoModal';
import { TrustBadgesSection } from './components/TrustBadgesSection';
import { WishlistDrawer } from './components/WishlistDrawer';
import { StoreProvider, useStore } from './context/StoreContext';

const StorefrontContent: React.FC = () => {
  const {
    activePage,
    toast,
    navigateCollection,
  } = useStore();

  const renderMainContent = () => {
    if (activePage === 'product') {
      return <ProductDetailView />;
    }
    if (activePage === 'about') {
      return <AboutUsPage />;
    }
    if (activePage === 'collection' || activePage === 'bestsellers') {
      return <CatalogPageView mode={activePage} />;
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
      <WishlistDrawer />
      <SearchOverlay />
      <QuickViewModal />
      <SupportInfoModal />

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
