import React, { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product, SortOption } from '../types/store';
import { ProductCard } from './ProductCard';

interface CatalogPageViewProps {
  mode: 'collection' | 'bestsellers';
}

const PAGE_COPY = {
  collection: {
    breadcrumb: 'The Signature Collection',
    eyebrow: 'A TOUCH OF ELEGANCE',
    title: 'The Signature Collection',
    description:
      'Explore beautiful designs that complement your style and make every moment a little more special.',
  },
  bestsellers: {
    breadcrumb: 'Best Sellers',
    eyebrow: 'CUSTOMER FAVORITES',
    title: 'Our Bestsellers',
    description:
      'The viral icons loved by jewellery enthusiasts worldwide, crafted for everyday radiance.',
  },
};

function sortProducts(items: Product[], sortBy: SortOption): Product[] {
  const copy = [...items];
  if (sortBy === 'price-asc') return copy.sort((a, b) => a.price - b.price);
  if (sortBy === 'price-desc') return copy.sort((a, b) => b.price - a.price);
  if (sortBy === 'top-rated') {
    return copy.sort(
      (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (b.reviewCount ?? 0) - (a.reviewCount ?? 0)
    );
  }
  return copy;
}

export const CatalogPageView: React.FC<CatalogPageViewProps> = ({ mode }) => {
  const {
    products,
    isCatalogLoading,
    catalogError,
    reloadCatalog,
    navigateHome,
    selectedCollectionCategory,
  } = useStore();
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const meta = PAGE_COPY[mode];

  const basePool = useMemo(() => {
    if (mode === 'bestsellers') {
      const explicitBestSellers = products.filter((p) => p.isBestseller);
      return explicitBestSellers.length > 0 ? explicitBestSellers : products;
    }
    if (selectedCollectionCategory !== 'All') {
      return products.filter((p) => p.category === selectedCollectionCategory);
    }
    return products;
  }, [mode, products, selectedCollectionCategory]);

  const displayedProducts = useMemo(
    () => sortProducts(basePool, sortBy),
    [basePool, sortBy]
  );

  const gridClasses =
    displayedProducts.length === 1
      ? 'mt-8 max-w-[320px] mx-auto animate-fade-in'
      : displayedProducts.length === 2
        ? 'mt-8 max-w-[660px] mx-auto grid grid-cols-2 gap-3.5 sm:gap-5 lg:gap-6 animate-fade-in'
        : displayedProducts.length === 3
          ? 'mt-8 max-w-[960px] mx-auto grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-5 lg:gap-6 animate-fade-in'
          : 'mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6 animate-fade-in';

  return (
    <main className="bg-[#FAF8F3] flex-1 py-8 sm:py-12 lg:py-14 animate-fade-in">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Top Breadcrumb Bar */}
        <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
          <button
            type="button"
            onClick={navigateHome}
            className="inline-flex items-center gap-2 text-[13px] font-medium text-[#171717] hover:text-[#C5A46D] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>

          <nav aria-label="Breadcrumb" className="text-[12px] text-[#77736D]">
            <span>Home</span>
            <span className="mx-2">/</span>
            <span className="text-[#171717] font-medium">
              {mode === 'collection' && selectedCollectionCategory !== 'All'
                ? selectedCollectionCategory
                : meta.breadcrumb}
            </span>
          </nav>
        </div>

        {/* Editorial Page Header */}
        <div className="text-center max-w-xl mx-auto">
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#77736D]">
            {meta.eyebrow}
          </p>
          <h1 className="font-serif-luxury text-[32px] sm:text-[42px] font-semibold text-[#171717] mt-2 leading-tight">
            {mode === 'collection' && selectedCollectionCategory !== 'All'
              ? `${selectedCollectionCategory}${selectedCollectionCategory.endsWith('s') ? '' : 's'}`
              : meta.title}
          </h1>
          <p className="mt-3 text-[14px] text-[#77736D] leading-relaxed">
            {meta.description}
          </p>
        </div>

        {/* Product Count & Sort Controls */}
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EAE5DC]">
          <p className="text-[13px] text-[#77736D] text-center sm:text-left">
            Showing <span className="font-semibold text-[#171717]">{displayedProducts.length}</span>{' '}
            {displayedProducts.length === 1 ? 'signature piece' : 'signature pieces'}
          </p>

          <div className="flex items-center justify-center sm:justify-end gap-2">
            <label htmlFor={`sort-${mode}`} className="text-[12px] text-[#77736D]">
              Sort by:
            </label>
            <select
              id={`sort-${mode}`}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-9 px-3 bg-white border border-[#EAE5DC] rounded-[4px] text-[12.5px] text-[#171717] focus:outline-none focus:border-[#C5A46D] cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="top-rated">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {isCatalogLoading ? (
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5 lg:gap-6 max-w-[960px] mx-auto">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-lg border border-[#EAE5DC] overflow-hidden animate-pulse"
              >
                <div className="aspect-square bg-white" />
                <div className="p-4 space-y-2.5">
                  <div className="h-3 w-16 bg-[#EAE5DC] rounded" />
                  <div className="h-4 w-3/4 bg-[#EAE5DC] rounded" />
                  <div className="h-10 w-full bg-[#EAE5DC] rounded-[4px]" />
                </div>
              </div>
            ))}
          </div>
        ) : catalogError ? (
          <div className="mt-10 max-w-md mx-auto p-6 rounded-xl bg-white border border-[#EAE5DC] text-center space-y-3">
            <p className="text-[13.5px] text-[#57534E]">{catalogError}</p>
            <button
              type="button"
              onClick={() => void reloadCatalog()}
              className="inline-flex items-center justify-center px-5 py-2 rounded-[4px] bg-[#171717] text-white text-[13px] font-medium hover:bg-[#2C2A27] transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="mt-12 text-center py-10">
            <p className="text-[14px] text-[#77736D]">
              No products matched this collection right now.
            </p>
          </div>
        ) : (
          <div key={`${mode}-${sortBy}`} className={gridClasses}>
            {displayedProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} priority={idx < 4} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
