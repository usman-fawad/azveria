import React from 'react';
import { Heart, Loader2, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatPrice,
  getOptimizedShopifyImageUrl,
  preloadProductMedia,
} from '../services/shopifyCart';

export const WishlistDrawer: React.FC = () => {
  const {
    products,
    wishlistIds,
    isWishlistOpen,
    closeWishlist,
    toggleWishlist,
    addToCart,
    isCartMutating,
    mutatingLineId,
    openProductPage,
  } = useStore();

  if (!isWishlistOpen) return null;

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Wishlist"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] animate-fade-in"
        onClick={closeWishlist}
      />

      <div className="relative w-full max-w-[400px] bg-white h-full shadow-2xl flex flex-col z-10 animate-slide-right">
        <div className="px-6 py-4 border-b border-[#EAE5DC] bg-[#FAF8F3] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-[#C5A46D] fill-[#C5A46D]" />
            <h2 className="font-serif-luxury text-lg font-semibold text-[#171717]">
              Saved Pieces ({savedProducts.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeWishlist}
            aria-label="Close wishlist"
            className="p-1.5 text-[#171717] hover:text-[#C5A46D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {savedProducts.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
            <div className="w-14 h-14 rounded-full bg-[#FAF8F3] border border-[#EAE5DC] flex items-center justify-center mb-4">
              <Heart className="w-6 h-6 text-[#77736D]" />
            </div>
            <h3 className="font-serif-luxury text-xl text-[#171717]">
              Your wishlist is empty
            </h3>
            <p className="mt-2 text-[13px] text-[#77736D] leading-relaxed">
              Tap the heart icon on any AZVERIA creation to curate your personal collection.
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 luxury-scroll">
            {savedProducts.map((product) => {
              const currency = product.currencyCode || 'PKR';
              const hasCompareAt = product.originalPrice > product.price;
              const isAdding = isCartMutating && mutatingLineId === product.id;

              return (
                <div
                  key={product.id}
                  className="flex gap-3.5 pb-4 border-b border-[#EAE5DC]"
                >
                  <img
                    src={getOptimizedShopifyImageUrl(product.image, 180)}
                    alt={product.name}
                    decoding="async"
                    onMouseEnter={() => preloadProductMedia(product)}
                    onClick={() => openProductPage(product.slug)}
                    className="w-20 h-20 rounded-md object-cover bg-[#FAF8F3] border border-[#EAE5DC] cursor-pointer shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openProductPage(product.slug)}
                        className="text-left font-serif-luxury text-[14px] font-medium text-[#171717] hover:text-[#C5A46D] cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id, product.name)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="text-[#9E9991] hover:text-[#C93B3B] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      {hasCompareAt && (
                        <span className="text-xs text-[#9E9991] line-through">
                          {formatPrice(product.originalPrice, currency)}
                        </span>
                      )}
                      <span className="text-sm font-bold text-[#171717]">
                        {formatPrice(product.price, currency)}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={product.inStock === false || isAdding}
                      onClick={async () => {
                        if (product.inStock === false || isAdding) return;
                        const added = await addToCart(product, { openDrawer: true });
                        if (added) closeWishlist();
                      }}
                      className={`mt-2.5 w-full h-8 text-xs font-medium rounded-[4px] flex items-center justify-center gap-1.5 transition-colors ${
                        product.inStock === false
                          ? 'bg-[#EDE9E0] text-[#77736D] border border-[#DDD6C8] cursor-not-allowed'
                          : isAdding
                            ? 'bg-[#2C2A27] text-white opacity-85 cursor-wait'
                            : 'bg-[#171717] hover:bg-[#2C2A27] text-white cursor-pointer'
                      }`}
                    >
                      {product.inStock === false ? (
                        <span>Out of Stock</span>
                      ) : isAdding ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Adding...</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Move to Bag</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
