import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Search, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatPrice,
  getOptimizedShopifyImageUrl,
  preloadProductMedia,
} from '../services/shopifyCart';

export const SearchOverlay: React.FC = () => {
  const {
    products,
    isCatalogLoading,
    isSearchOpen,
    closeSearch,
    openProductPage,
    addToCart,
    isCartMutating,
    mutatingLineId,
  } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [isSearchOpen]);

  if (!isSearchOpen) return null;

  const q = query.trim().toLowerCase();
  const matches = q
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.materials.toLowerCase().includes(q)
      )
    : products.slice(0, 4);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search AZVERIA Catalogue"
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] animate-fade-in"
        onClick={closeSearch}
      />

      <div className="relative bg-white w-full max-w-2xl rounded-xl border border-[#EAE5DC] shadow-2xl overflow-hidden z-10 animate-fade-slide-up">
        <div className="p-4 sm:p-5 border-b border-[#EAE5DC] flex items-center gap-3 bg-[#FAF8F3]">
          <Search className="w-5 h-5 text-[#77736D] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Tulip Bracelet, pearl earrings, heart necklace..."
            className="flex-1 bg-transparent text-[15px] text-[#171717] placeholder:text-[#9E9991] focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Close search"
            className="p-1.5 text-[#171717] hover:text-[#C5A46D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 max-h-[65vh] overflow-y-auto luxury-scroll">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#77736D] mb-3">
            {q ? `${matches.length} Matching Pieces` : 'Popular Searches'}
          </p>

          {isCatalogLoading && products.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#77736D]">
              Loading catalogue...
            </p>
          ) : matches.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#77736D]">
              No jewellery pieces matched &ldquo;{query}&rdquo;. Try searching for &ldquo;bracelet&rdquo;,
              &ldquo;earrings&rdquo;, or &ldquo;necklace&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {matches.map((product) => {
                const isAdding = isCartMutating && mutatingLineId === product.id;
                const isOutOfStock = product.inStock === false;
                return (
                  <div
                    key={product.id}
                    onMouseEnter={() => preloadProductMedia(product)}
                    className="flex items-center gap-3 p-2.5 rounded-lg border border-[#EAE5DC] hover:border-[#C5A46D] transition-colors bg-white"
                  >
                    <img
                      src={getOptimizedShopifyImageUrl(product.image, 180)}
                      alt={product.name}
                      decoding="async"
                      onClick={() => openProductPage(product.slug)}
                      className="w-16 h-16 rounded object-cover bg-[#FAF8F3] cursor-pointer shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-[#77736D]">
                        {product.category}
                      </p>
                      <button
                        type="button"
                        onClick={() => openProductPage(product.slug)}
                        className="text-left font-serif-luxury text-[13.5px] font-medium text-[#171717] hover:text-[#C5A46D] line-clamp-1 cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="text-[13px] font-bold text-[#171717]">
                          {formatPrice(product.price, product.currencyCode || 'PKR')}
                        </span>
                        <button
                          type="button"
                          disabled={isOutOfStock || isAdding}
                          onClick={async () => {
                            if (isOutOfStock || isAdding) return;
                            const added = await addToCart(product, { openDrawer: true });
                            if (added) closeSearch();
                          }}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] rounded ${
                            isOutOfStock
                              ? 'bg-[#EDE9E0] text-[#77736D] cursor-not-allowed'
                              : 'bg-[#171717] text-white hover:bg-[#2C2A27] cursor-pointer'
                          }`}
                        >
                          {isAdding ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <ShoppingBag className="w-3 h-3" />
                          )}
                          {isOutOfStock ? 'Sold Out' : 'Add'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
