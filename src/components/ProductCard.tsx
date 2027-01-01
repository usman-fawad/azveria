import React from 'react';
import { Heart, Loader2, ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatPrice,
  getOptimizedShopifyImageUrl,
  getShopifyImageSrcSet,
  preloadProductMedia,
} from '../services/shopifyCart';
import { prefetchPrimaryRouteChunks } from '../services/routePrefetch';
import type { Product } from '../types/store';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, priority = false }) => {
  const {
    addToCart,
    isCartMutating,
    mutatingLineId,
    toggleWishlist,
    isWishlisted,
    openQuickView,
    openProductPage,
  } = useStore();

  const saved = isWishlisted(product.id);
  const isOutOfStock = product.inStock === false;
  const isAdding = isCartMutating && mutatingLineId === product.id;
  const hasCompareAt =
    product.discountPercent > 0 && product.originalPrice > product.price;
  const currency = product.currencyCode || 'PKR';

  const cardImageSrc = getOptimizedShopifyImageUrl(product.image, 600);
  const cardImageSrcSet = getShopifyImageSrcSet(product.image, [360, 600, 900]);

  return (
    <article
      onMouseEnter={() => {
        prefetchPrimaryRouteChunks();
        preloadProductMedia(product);
      }}
      onTouchStart={() => {
        prefetchPrimaryRouteChunks();
        preloadProductMedia(product);
      }}
      className={`bg-white rounded-lg overflow-hidden flex flex-col transition-all duration-300 group ${
        isOutOfStock
          ? 'border border-[#E5DFD3] opacity-75'
          : 'border border-[#D4CBB9] shadow-[0_2px_12px_rgba(23,23,23,0.04)] hover:border-[#C5A46D] hover:shadow-[0_14px_34px_rgba(23,23,23,0.08)]'
      }`}
    >
      {/* 1:1 Product Image Area */}
      <div
        className="relative aspect-square bg-[#FAF8F3] border-b border-[#EAE5DC] overflow-hidden cursor-pointer"
        onClick={() => openProductPage(product.slug)}
      >
        <img
          src={cardImageSrc}
          srcSet={cardImageSrcSet}
          sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 280px"
          alt={product.name}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
            isOutOfStock ? 'grayscale-[55%] opacity-55' : 'group-hover:scale-[1.04]'
          }`}
        />

        {/* Top-Left Merchandising or Stock Badge */}
        {(isOutOfStock || product.badge) && (
          <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1 z-10 pointer-events-none">
            <span
              className={`text-[9px] sm:text-[10px] font-semibold tracking-[0.06em] uppercase px-2 py-[2.5px] rounded-[2px] border ${
                isOutOfStock
                  ? 'bg-[#171717]/85 text-white border-[#171717]'
                  : 'bg-[#FAF8F3]/95 text-[#171717] border-[#EAE5DC]'
              }`}
            >
              {isOutOfStock ? 'Out of Stock' : product.badge}
            </span>
          </div>
        )}

        {/* Top-Right Wishlist Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id, product.name);
          }}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 border border-[#EAE5DC]/70 shadow-sm flex items-center justify-center hover:scale-105 transition-transform z-10 cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              saved ? 'fill-[#C5A46D] text-[#C5A46D]' : 'text-[#171717] stroke-[1.6]'
            }`}
          />
        </button>

        {/* Quick View Hover Overlay */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openQuickView(product);
          }}
          className="hidden sm:block absolute inset-x-3 bottom-3 py-2 bg-[#EAE5DC]/85 hover:bg-white/95 backdrop-blur-md text-[#171717] text-[12px] font-medium tracking-wide text-center rounded-[4px] border border-[#D8D0C3] opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 focus:opacity-100 focus:translate-y-0 transition-all duration-200 z-10 cursor-pointer"
        >
          Quick View
        </button>
      </div>

      {/* Product Body */}
      <div className="p-3 sm:p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#77736D]">
            {product.category}
          </span>
          <button
            type="button"
            onClick={() => openQuickView(product)}
            className="sm:hidden text-[10.5px] font-medium text-[#77736D] underline underline-offset-2 cursor-pointer"
          >
            Quick View
          </button>
        </div>

        <h3 className="mt-1 mb-1.5 min-h-[2.6em]">
          <button
            type="button"
            onClick={() => openProductPage(product.slug)}
            className="text-left font-serif-luxury text-[14px] sm:text-[15.5px] font-medium text-[#171717] leading-snug line-clamp-2 hover:text-[#C5A46D] transition-colors cursor-pointer"
          >
            {product.name}
          </button>
        </h3>

        {/* Rating Row (shown when rating metadata exists) */}
        {typeof product.rating === 'number' && typeof product.reviewCount === 'number' && (
          <div className="flex items-center gap-1 mb-2.5">
            <div className="flex items-center gap-0.5" aria-label={`Rated ${product.rating} out of 5`}>
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className="w-3 h-3 fill-[#D4A359] text-[#D4A359]"
                />
              ))}
            </div>
            <span className="text-[11px] text-[#77736D]">({product.reviewCount})</span>
          </div>
        )}

        {/* Pricing Row */}
        <div className="mt-auto mb-3 flex items-center flex-wrap gap-1.5 sm:gap-2">
          {hasCompareAt && (
            <span className="text-[12px] text-[#9E9991] line-through">
              {formatPrice(product.originalPrice, currency)}
            </span>
          )}
          <span className="text-[15px] sm:text-[16px] font-bold text-[#171717]">
            {formatPrice(product.price, currency)}
          </span>
          {hasCompareAt && (
            <span className="bg-[#FDECEC] text-[#C93B3B] text-[10px] sm:text-[11px] font-semibold px-1.5 py-[2px] rounded-[3px]">
              -{product.discountPercent}%
            </span>
          )}
        </div>

        {/* Add to Bag Button */}
        <button
          type="button"
          disabled={isOutOfStock || isAdding}
          onClick={() => {
            if (!isOutOfStock && !isAdding) {
              void addToCart(product);
            }
          }}
          className={`w-full h-10 text-[12.5px] sm:text-[13px] font-medium rounded-[4px] flex items-center justify-center gap-2 transition-all ${
            isOutOfStock
              ? 'bg-[#EDE9E0] text-[#77736D] border border-[#DDD6C8] cursor-not-allowed'
              : isAdding
                ? 'bg-[#2C2A27] text-white opacity-85 cursor-wait'
                : 'bg-[#171717] hover:bg-[#2C2A27] active:scale-[0.99] text-white cursor-pointer'
          }`}
        >
          {isOutOfStock ? (
            <span>Out of Stock</span>
          ) : isAdding ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Adding...</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5 stroke-[1.7]" />
              <span>Add to Bag</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
};
