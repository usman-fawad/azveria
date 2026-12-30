import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { PRODUCT_LOOKS } from '../data/catalog';

export const ProductLooksSection: React.FC = () => {
  const [startIndex, setStartIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const total = PRODUCT_LOOKS.length;

  const handlePrev = () => {
    setStartIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % total);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) handleNext();
      else handlePrev();
    }
    touchStartX.current = null;
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % total));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + total) % total));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, total]);

  const visibleDesktopLooks = [0, 1, 2].map((offset) => {
    const index = (startIndex + offset) % total;
    return { item: PRODUCT_LOOKS[index], index };
  });

  const mobileLook = PRODUCT_LOOKS[startIndex];
  const activeLook = lightboxIndex !== null ? PRODUCT_LOOKS[lightboxIndex] : null;

  return (
    <section
      id="product-looks"
      aria-label="This Is How Product Looks Like"
      className="bg-[#FAF8F3] py-11 sm:py-14 lg:py-16 border-t border-[#EAE5DC] defer-section"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#77736D]">
            WORN IN REAL LIGHT
          </p>
          <h2 className="font-serif-luxury text-[26px] sm:text-[34px] font-semibold text-[#171717] mt-1.5 leading-tight">
            This Is How Product Looks Like
          </h2>
        </div>

        {/* Desktop 3-Card Compact Row */}
        <div className="hidden md:grid md:grid-cols-3 gap-4 lg:gap-5 max-w-[700px] mx-auto mt-7">
          {visibleDesktopLooks.map(({ item, index }) => (
            <button
              key={`${item.id}-${startIndex}`}
              type="button"
              onClick={() => setLightboxIndex(index)}
              aria-label={`View ${item.alt}`}
              className="group relative aspect-[4/5] bg-white border border-[#EAE5DC] rounded-xl overflow-hidden shadow-[0_6px_20px_rgba(23,23,23,0.05)] cursor-pointer text-left animate-fade-in"
            >
              <img
                src={item.image}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            </button>
          ))}
        </div>

        {/* Mobile Single-Card Swipeable Row */}
        <div
          className="md:hidden mt-6"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <button
            key={mobileLook.id}
            type="button"
            onClick={() => setLightboxIndex(startIndex)}
            aria-label={`View ${mobileLook.alt}`}
            className="block w-full max-w-[235px] mx-auto aspect-[4/5] bg-white border border-[#EAE5DC] rounded-xl overflow-hidden shadow-[0_6px_20px_rgba(23,23,23,0.05)] cursor-pointer text-left animate-fade-in"
          >
            <img
              src={mobileLook.image}
              alt={mobileLook.alt}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center"
            />
          </button>
        </div>

        {/* Forward / Back Arrow Controls & Indicators */}
        <div className="mt-6 sm:mt-7 flex items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous product photos"
            className="w-10 h-10 rounded-full bg-white border border-[#EAE5DC] shadow-xs flex items-center justify-center text-[#171717] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5">
            {PRODUCT_LOOKS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Jump to look ${idx + 1}`}
                onClick={() => setStartIndex(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === startIndex ? 'w-6 bg-[#171717]' : 'w-1.5 bg-[#D6CFC3]'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next product photos"
            className="w-10 h-10 rounded-full bg-white border border-[#EAE5DC] shadow-xs flex items-center justify-center text-[#171717] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Lightbox Preview */}
      {activeLook && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Product look preview"
        >
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px] animate-fade-in"
            onClick={() => setLightboxIndex(null)}
          />
          <div className="relative z-10 max-w-lg w-full bg-white rounded-xl overflow-hidden border border-[#EAE5DC] shadow-2xl animate-fade-slide-up">
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close preview"
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 border border-[#EAE5DC] flex items-center justify-center text-[#171717] hover:text-[#C5A46D] z-20 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative aspect-[3/4] bg-[#FAF8F3]">
              <img
                src={activeLook.image}
                alt={activeLook.alt}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex - 1 + total) % total)}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-[#EAE5DC] flex items-center justify-center text-[#171717] hover:text-[#C5A46D] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % total)}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-[#EAE5DC] flex items-center justify-center text-[#171717] hover:text-[#C5A46D] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
