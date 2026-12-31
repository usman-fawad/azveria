import React, { useEffect, useRef, useState } from 'react';
import { Heart, Loader2, Play, ShoppingBag, Star, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatPrice,
  getColorHexForValue,
  getInitialSelectedOptions,
  getOptimizedShopifyImageUrl,
  getShopifyImageSrcSet,
  isColorOptionName,
  resolveSelectedVariant,
} from '../services/shopifyCart';
import { trackMetaViewContent } from '../services/metaPixel';
import { StockStatusPill } from './StockStatusPill';

export const QuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    closeQuickView,
    addToCart,
    isCartMutating,
    mutatingLineId,
    toggleWishlist,
    isWishlisted,
    openProductPage,
  } = useStore();

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [previewImage, setPreviewImage] = useState<string>('');
  const lastTrackedProductIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (quickViewProduct) {
      const initialOpts = getInitialSelectedOptions(quickViewProduct);
      setSelectedOptions(initialOpts);
      const initialVariant = resolveSelectedVariant(quickViewProduct, initialOpts);
      setPreviewImage(initialVariant?.image || quickViewProduct.image);

      if (lastTrackedProductIdRef.current !== quickViewProduct.id) {
        lastTrackedProductIdRef.current = quickViewProduct.id;
        trackMetaViewContent({
          contentId: initialVariant?.id || quickViewProduct.shopifyVariantId || quickViewProduct.id,
          value: initialVariant?.price ?? quickViewProduct.price,
          currency: initialVariant?.currencyCode ?? quickViewProduct.currencyCode ?? 'PKR',
        });
      }
    } else {
      lastTrackedProductIdRef.current = null;
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const activeVariant = resolveSelectedVariant(quickViewProduct, selectedOptions);
  const displayPrice = activeVariant?.price ?? quickViewProduct.price;
  const displayOriginalPrice = activeVariant?.originalPrice ?? quickViewProduct.originalPrice;
  const displayDiscount = activeVariant?.discountPercent ?? quickViewProduct.discountPercent;
  const displayCurrency = activeVariant?.currencyCode ?? quickViewProduct.currencyCode ?? 'PKR';
  const isAvailable = activeVariant
    ? activeVariant.availableForSale
    : quickViewProduct.inStock !== false;
  const hasCompareAt = displayDiscount > 0 && displayOriginalPrice > displayPrice;
  const isAdding = isCartMutating && mutatingLineId === quickViewProduct.id;

  const saved = isWishlisted(quickViewProduct.id);
  const selectedColorEntry = Object.entries(selectedOptions).find(([name]) =>
    isColorOptionName(name)
  );
  const selectedColorValue = selectedColorEntry?.[1];

  const handleOptionSelect = (optionName: string, value: string) => {
    const nextOptions = { ...selectedOptions, [optionName]: value };
    setSelectedOptions(nextOptions);
    const matchedVariant = resolveSelectedVariant(quickViewProduct, nextOptions);
    if (matchedVariant?.image) {
      setPreviewImage(matchedVariant.image);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view ${quickViewProduct.name}`}
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] animate-fade-in"
        onClick={closeQuickView}
      />
      <div className="relative bg-white rounded-xl max-w-3xl w-full overflow-hidden shadow-2xl border border-[#EAE5DC] grid grid-cols-1 md:grid-cols-2 z-10 animate-fade-slide-up max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={closeQuickView}
          aria-label="Close quick view"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/90 border border-[#EAE5DC] flex items-center justify-center text-[#171717] hover:text-[#C5A46D] z-20 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Photo */}
        <div className="aspect-square bg-[#FAF8F3] relative">
          <img
            src={getOptimizedShopifyImageUrl(previewImage || quickViewProduct.image, 720)}
            srcSet={getShopifyImageSrcSet(previewImage || quickViewProduct.image, [480, 720, 960])}
            sizes="(max-width: 768px) 90vw, 384px"
            alt={quickViewProduct.name}
            decoding="async"
            fetchPriority="high"
            className="w-full h-full object-cover"
          />
          {quickViewProduct.video && (
            <button
              type="button"
              onClick={() => openProductPage(quickViewProduct.slug)}
              className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-1.5 bg-white/92 hover:bg-white text-[#171717] text-[11px] font-semibold px-3 py-1.5 rounded-full border border-[#EAE5DC] shadow-sm cursor-pointer"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Watch Product Video</span>
            </button>
          )}
        </div>

        {/* Right Details */}
        <div className="p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#77736D]">
              {quickViewProduct.category}
            </p>
            <h2 className="font-serif-luxury text-2xl font-semibold text-[#171717] mt-1">
              {quickViewProduct.name}
            </h2>

            {typeof quickViewProduct.rating === 'number' &&
              typeof quickViewProduct.reviewCount === 'number' && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-[#D4A359] text-[#D4A359]" />
                    ))}
                  </div>
                  <span className="text-xs text-[#77736D]">
                    {quickViewProduct.rating} ({quickViewProduct.reviewCount} reviews)
                  </span>
                </div>
              )}

            <div className="mt-4 flex items-center gap-2.5">
              {hasCompareAt && (
                <span className="text-sm text-[#9E9991] line-through">
                  {formatPrice(displayOriginalPrice, displayCurrency)}
                </span>
              )}
              <span className="text-xl font-bold text-[#171717]">
                {formatPrice(displayPrice, displayCurrency)}
              </span>
              {hasCompareAt && (
                <span className="bg-[#FDECEC] text-[#C93B3B] text-xs font-semibold px-2 py-0.5 rounded">
                  Sale {displayDiscount}% Off
                </span>
              )}
            </div>

            {quickViewProduct.shortDescription && (
              <p className="mt-4 text-[13px] text-[#57534E] leading-relaxed">
                {quickViewProduct.shortDescription}
              </p>
            )}

            {/* Dynamic Shopify Variant Option Selectors */}
            {quickViewProduct.options && quickViewProduct.options.length > 0 && (
              <div className="mt-5 space-y-3.5">
                {quickViewProduct.options.map((opt) => {
                  const isColor = isColorOptionName(opt.name);
                  const currentValue = selectedOptions[opt.name] ?? opt.values[0];

                  return (
                    <div key={opt.id || opt.name}>
                      <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#171717] mb-2">
                        {opt.name}:{' '}
                        <span className="font-normal text-[#77736D]">{currentValue}</span>
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {opt.values.map((val) => {
                          const active = currentValue === val;
                          const colorHex = isColor ? getColorHexForValue(val) : undefined;
                          return (
                            <button
                              key={val}
                              type="button"
                              onClick={() => handleOptionSelect(opt.name, val)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
                                isColor ? 'rounded-full' : 'rounded-[4px]'
                              } ${
                                active
                                  ? 'border-[#171717] bg-[#171717] text-white'
                                  : 'border-[#EAE5DC] bg-[#FAF8F3] text-[#171717] hover:border-[#C5A46D]'
                              }`}
                            >
                              {colorHex && (
                                <span
                                  className="w-3 h-3 rounded-full border border-black/15"
                                  style={{ background: colorHex }}
                                />
                              )}
                              <span>{val}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-5 space-y-2.5">
            <StockStatusPill
              product={{
                inStock: isAvailable,
                stockNotice: quickViewProduct.stockNotice,
              }}
              compact
            />

            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={!isAvailable || isAdding}
                onClick={() => {
                  if (!isAvailable || isAdding) return;
                  void addToCart(quickViewProduct, {
                    variantId: activeVariant?.id,
                    color: selectedColorValue,
                    image: previewImage || quickViewProduct.image,
                  });
                  closeQuickView();
                }}
                className={`flex-1 h-11 text-[13px] font-medium rounded-[4px] flex items-center justify-center gap-2 transition-colors ${
                  !isAvailable
                    ? 'bg-[#EDE9E0] text-[#77736D] border border-[#DDD6C8] cursor-not-allowed'
                    : isAdding
                      ? 'bg-[#2C2A27] text-white opacity-85 cursor-wait'
                      : 'bg-[#171717] hover:bg-[#2C2A27] text-white cursor-pointer'
                }`}
              >
                {!isAvailable ? (
                  <span>Out of Stock</span>
                ) : isAdding ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Adding...</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(quickViewProduct.id, quickViewProduct.name)}
                aria-label="Toggle wishlist"
                className="w-11 h-11 border border-[#EAE5DC] rounded-[4px] flex items-center justify-center hover:border-[#C5A46D] cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${
                    saved ? 'fill-[#C5A46D] text-[#C5A46D]' : 'text-[#171717]'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-end pt-2 text-[12px]">
              <button
                type="button"
                onClick={() => openProductPage(quickViewProduct.slug)}
                className="text-[#171717] font-medium underline underline-offset-4 hover:text-[#C5A46D] cursor-pointer"
              >
                View Full Details &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
