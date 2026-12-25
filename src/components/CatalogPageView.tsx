import React, { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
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
    return copy.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  }
  return copy;
}

export const CatalogPageView: React.FC<CatalogPageViewProps> = ({ mode }) => {
  const { navigateHome, selectedCollectionCategory } = useStore();
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const meta = PAGE_COPY[mode];

  const basePool = useMemo(() => {
    if (mode === 'bestsellers') return PRODUCTS.filter((p) => p.isBestseller);
    if (selectedCollectionCategory !== 'All') {
      return PRODUCTS.filter((p) => p.category === selectedCollectionCategory);
    }
    return PRODUCTS;
  }, [mode, selectedCollectionCategory]);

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
        <div key={`${mode}-${sortBy}`} className={gridClasses}>
          {displayedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </main>
  );
};
