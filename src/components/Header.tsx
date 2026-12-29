import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { ProductCategory } from '../types/store';
import { BrandMark } from './BrandMark';

const CATEGORIES: Array<{ label: string; value: ProductCategory | 'All' }> = [
  { label: 'All Pieces', value: 'All' },
  { label: 'Necklaces', value: 'Necklace' },
  { label: 'Bracelets', value: 'Bracelet' },
  { label: 'Earrings', value: 'Earrings' },
  { label: 'Rings', value: 'Rings' },
];

export const Header: React.FC = () => {
  const {
    totalBagCount,
    wishlistIds,
    activePage,
    navigateHome,
    navigateCollection,
    navigateBestSellers,
    navigateAbout,
    openCart,
    openWishlist,
    openSearch,
  } = useStore();

  const [isCollectionOpen, setIsCollectionOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileCollectionsOpen, setIsMobileCollectionsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsCollectionOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getCategoryCount = (cat: ProductCategory | 'All') =>
    cat === 'All'
      ? PRODUCTS.length
      : PRODUCTS.filter((p) => p.category === cat).length;

  const activeCategories = CATEGORIES.filter(
    (cat) => cat.value === 'All' || getCategoryCount(cat.value) > 0
  );

  const handleCategoryClick = (cat: ProductCategory | 'All') => {
    navigateCollection(cat);
    setIsCollectionOpen(false);
    setIsMobileMenuOpen(false);
  };

  const handlePageNav = (action: () => void) => {
    action();
    setIsCollectionOpen(false);
    setIsMobileMenuOpen(false);
  };

  const activeLinkClass =
    'text-[#171717] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[2px] after:bg-[#171717]';
  const inactiveLinkClass = 'text-[#171717]/85 hover:text-[#C5A46D]';

  return (
    <>
      <header
        className={`sticky top-0 z-40 bg-white/95 backdrop-blur-md transition-shadow duration-300 border-b border-[#EAE5DC] ${
          isScrolled ? 'shadow-[0_6px_24px_rgba(23,23,23,0.06)]' : ''
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          {/* Left: Mobile hamburger + Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-[#171717] hover:text-[#C5A46D] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5 stroke-[1.7]" />
            </button>

            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                handlePageNav(navigateHome);
              }}
              aria-label="AZVERIA Home"
              className="inline-flex items-center focus:outline-none"
            >
              <BrandMark />
            </a>
          </div>

          {/* Center: Desktop Horizontal Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-9 xl:gap-11"
          >
            <button
              type="button"
              onClick={() => handlePageNav(navigateHome)}
              className={`relative py-1 text-[14px] font-medium transition-colors cursor-pointer ${
                activePage === 'home' ? activeLinkClass : inactiveLinkClass
              }`}
            >
              Home
            </button>

            {/* Collection Page & Dropdown */}
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => setIsCollectionOpen(true)}
              onMouseLeave={() => setIsCollectionOpen(false)}
            >
              <button
                type="button"
                aria-expanded={isCollectionOpen}
                onClick={() => handlePageNav(() => navigateCollection('All'))}
                className={`relative py-1 inline-flex items-center gap-1.5 text-[14px] font-medium transition-colors cursor-pointer ${
                  activePage === 'collection' ? activeLinkClass : inactiveLinkClass
                }`}
              >
                <span>Collection</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isCollectionOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isCollectionOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-64 animate-fade-in">
                  <div className="bg-white border border-[#EAE5DC] rounded-lg shadow-[0_18px_42px_rgba(23,23,23,0.1)] p-2">
                    <div className="px-3 py-2 border-b border-[#EAE5DC]/70 mb-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#77736D]">
                        The Signature Collection
                      </p>
                    </div>
                    {activeCategories.map((cat) => (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => handleCategoryClick(cat.value)}
                        className="w-full px-3 py-2.5 text-left text-[13.5px] text-[#171717] hover:bg-[#FAF8F3] hover:text-[#C5A46D] rounded-md flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span className="font-medium">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handlePageNav(navigateBestSellers)}
              className={`relative py-1 text-[14px] font-medium transition-colors cursor-pointer ${
                activePage === 'bestsellers' ? activeLinkClass : inactiveLinkClass
              }`}
            >
              Best Sellers
            </button>

            <button
              type="button"
              onClick={() => handlePageNav(navigateAbout)}
              className={`relative py-1 text-[14px] font-medium transition-colors cursor-pointer ${
                activePage === 'about' ? activeLinkClass : inactiveLinkClass
              }`}
            >
              About Us
            </button>
          </nav>

          {/* Right: Search, Wishlist, Shopping Bag */}
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search jewellery"
              className="p-1.5 text-[#171717] hover:text-[#C5A46D] transition-colors cursor-pointer"
            >
              <Search className="w-[20px] h-[20px] stroke-[1.6]" />
            </button>

            <button
              type="button"
              onClick={openWishlist}
              aria-label={`Wishlist (${wishlistIds.length} saved)`}
              className="relative p-1.5 text-[#171717] hover:text-[#C5A46D] transition-colors cursor-pointer"
            >
              <Heart className="w-[20px] h-[20px] stroke-[1.6]" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-0.5 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#C5A46D] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Shopping bag (${totalBagCount} items)`}
              className="relative p-1.5 text-[#171717] hover:text-[#C5A46D] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[20px] h-[20px] stroke-[1.6]" />
              {totalBagCount > 0 && (
                <span className="absolute -top-0.5 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#171717] text-white text-[10px] font-bold flex items-center justify-center">
                  {totalBagCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px] animate-fade-in"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-[84vw] max-w-[340px] bg-[#FAF8F3] h-full shadow-2xl flex flex-col animate-slide-left z-10">
            <div className="px-6 py-5 bg-white border-b border-[#EAE5DC] flex items-center justify-between">
              <BrandMark size="sm" />
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-[#171717] hover:text-[#C5A46D] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-2">
              <button
                type="button"
                onClick={() => handlePageNav(navigateHome)}
                className={`w-full py-3 text-left text-[15px] font-medium border-b border-[#EAE5DC] flex items-center justify-between cursor-pointer ${
                  activePage === 'home' ? 'text-[#C5A46D]' : 'text-[#171717]'
                }`}
              >
                Home
              </button>

              <div className="border-b border-[#EAE5DC]">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('All')}
                    className={`flex-1 py-3 text-left text-[15px] font-medium cursor-pointer ${
                      activePage === 'collection' ? 'text-[#C5A46D]' : 'text-[#171717]'
                    }`}
                  >
                    Collection
                  </button>
                  <button
                    type="button"
                    aria-label="Toggle collection categories"
                    onClick={() => setIsMobileCollectionsOpen((p) => !p)}
                    className="p-2 text-[#171717] cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        isMobileCollectionsOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>
                {isMobileCollectionsOpen && (
                  <div className="pb-3 pl-3 space-y-1">
                    {activeCategories.map((cat) => (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => handleCategoryClick(cat.value)}
                        className="w-full py-2 text-left text-[14px] text-[#57534E] hover:text-[#171717] flex items-center justify-between cursor-pointer"
                      >
                        <span>{cat.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => handlePageNav(navigateBestSellers)}
                className={`w-full py-3 text-left text-[15px] font-medium border-b border-[#EAE5DC] cursor-pointer ${
                  activePage === 'bestsellers' ? 'text-[#C5A46D]' : 'text-[#171717]'
                }`}
              >
                Best Sellers
              </button>

              <button
                type="button"
                onClick={() => handlePageNav(navigateAbout)}
                className={`w-full py-3 text-left text-[15px] font-medium border-b border-[#EAE5DC] cursor-pointer ${
                  activePage === 'about' ? 'text-[#C5A46D]' : 'text-[#171717]'
                }`}
              >
                About Us
              </button>

              <div className="pt-5">
                <div className="p-4 rounded-lg bg-[#171717] text-white">
                  <p className="text-[10px] tracking-[0.18em] uppercase text-[#C5A46D] font-semibold">
                    AZVERIA Promise
                  </p>
                  <p className="font-serif-luxury text-lg mt-1">A Touch of Elegance</p>
                  <p className="text-xs text-white/75 mt-1 leading-relaxed">
                    Expedited shipping with customs &amp; duties included and risk-free returns.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
