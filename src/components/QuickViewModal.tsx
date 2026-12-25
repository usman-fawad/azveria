import React, { useEffect, useState } from 'react';
import { Heart, Play, ShoppingBag, Star, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../services/shopifyCart';
import { StockStatusPill } from './StockStatusPill';

export const QuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    closeQuickView,
    addToCart,
    toggleWishlist,
    isWishlisted,
    openProductPage,
  } = useStore();

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string | undefined>(undefined);
  const [previewImage, setPreviewImage] = useState<string>('');

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedSize(quickViewProduct.availableSizes[0]);
      setSelectedColor(quickViewProduct.availableColors?.[0]?.name);
      setPreviewImage(quickViewProduct.image);
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const saved = isWishlisted(quickViewProduct.id);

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
            src={previewImage || quickViewProduct.image}
            alt={quickViewProduct.name}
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

            <div className="mt-4 flex items-center gap-2.5">
              <span className="text-sm text-[#9E9991] line-through">
                {formatPrice(quickViewProduct.originalPrice)}
              </span>
              <span className="text-xl font-bold text-[#171717]">
                {formatPrice(quickViewProduct.price)}
              </span>
              <span className="bg-[#FDECEC] text-[#C93B3B] text-xs font-semibold px-2 py-0.5 rounded">
                Sale {quickViewProduct.discountPercent}% Off
              </span>
            </div>

            <p className="mt-4 text-[13px] text-[#57534E] leading-relaxed">
              {quickViewProduct.shortDescription}
            </p>

            {/* Optional Colour Swatches */}
            {quickViewProduct.availableColors && quickViewProduct.availableColors.length > 0 && (
              <div className="mt-5">
                <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#171717] mb-2">
                  {quickViewProduct.category === 'Rings' ? 'Ring Finish' : 'Gemstone Shade'}:{' '}
                  <span className="font-normal text-[#77736D]">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {quickViewProduct.availableColors.map((col) => {
                    const active = selectedColor === col.name;
                    return (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => {
                          setSelectedColor(col.name);
                          setPreviewImage(col.image);
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#171717] bg-[#171717] text-white'
                            : 'border-[#EAE5DC] bg-[#FAF8F3] text-[#171717] hover:border-[#C5A46D]'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-black/15"
                          style={{ background: col.hex }}
                        />
                        <span>{col.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selector */}
            <div className="mt-5">
              <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#171717] mb-2">
                Size / Length
              </p>
              <div className="flex flex-wrap gap-2">
                {quickViewProduct.availableSizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-3 py-1.5 text-xs rounded-[4px] border transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'border-[#171717] bg-[#171717] text-white'
                        : 'border-[#EAE5DC] bg-[#FAF8F3] text-[#171717] hover:border-[#C5A46D]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            <StockStatusPill product={quickViewProduct} compact />

            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={quickViewProduct.inStock === false}
                onClick={() => {
                  if (quickViewProduct.inStock === false) return;
                  addToCart(quickViewProduct, {
                    size: selectedSize,
                    color: selectedColor,
                    image: previewImage || quickViewProduct.image,
                  });
                  closeQuickView();
                }}
                className={`flex-1 h-11 text-[13px] font-medium rounded-[4px] flex items-center justify-center gap-2 transition-colors ${
                  quickViewProduct.inStock === false
                    ? 'bg-[#EDE9E0] text-[#77736D] border border-[#DDD6C8] cursor-not-allowed'
                    : 'bg-[#171717] hover:bg-[#2C2A27] text-white cursor-pointer'
                }`}
              >
                {quickViewProduct.inStock === false ? (
                  <span>Out of Stock</span>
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
                className="font-semibold text-[#171717] underline underline-offset-4 hover:text-[#C5A46D] cursor-pointer"
              >
                View Full Details
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
