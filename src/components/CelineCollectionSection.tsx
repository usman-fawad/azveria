import React from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

interface CelineCollectionSectionProps {
  onViewCollectionPage: () => void;
}

export const CelineCollectionSection: React.FC<CelineCollectionSectionProps> = ({
  onViewCollectionPage,
}) => {
  const { products, isCatalogLoading, catalogError, reloadCatalog } = useStore();

  const signatureTagged = products.filter((p) =>
    p.collectionHandles?.some((h) => h.includes('signature') || h.includes('celine'))
  );
  const displayedProducts = signatureTagged.length > 0 ? signatureTagged : products;

  const gridClasses =
    displayedProducts.length === 1
      ? 'mt-8 sm:mt-10 max-w-[320px] mx-auto animate-fade-in'
      : displayedProducts.length === 2
        ? 'mt-8 sm:mt-10 max-w-[660px] mx-auto grid grid-cols-2 gap-3.5 sm:gap-5 lg:gap-6 animate-fade-in'
        : 'mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6 animate-fade-in';

  return (
    <section
      id="collection"
      className="bg-white py-14 sm:py-18 lg:py-22 border-t border-[#EAE5DC]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Heading */}
        <div className="text-center max-w-xl mx-auto">
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#77736D]">
            A TOUCH OF ELEGANCE
          </p>
          <h2 className="font-serif-luxury text-[30px] sm:text-[38px] font-semibold text-[#171717] mt-2 leading-tight">
            The Signature Collection
          </h2>
          <p className="mt-2.5 text-[14px] text-[#77736D] leading-relaxed">
            Explore beautiful designs that complement your style and make every moment a little
            more special.
          </p>
        </div>

        {/* Loading, Error, or Live Product Grid */}
        {isCatalogLoading ? (
          <div className="mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5 lg:gap-6 max-w-[960px] mx-auto">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-lg border border-[#EAE5DC] overflow-hidden animate-pulse"
              >
                <div className="aspect-square bg-[#FAF8F3]" />
                <div className="p-4 space-y-2.5">
                  <div className="h-3 w-16 bg-[#EAE5DC] rounded" />
                  <div className="h-4 w-3/4 bg-[#EAE5DC] rounded" />
                  <div className="h-4 w-24 bg-[#EAE5DC] rounded" />
                  <div className="h-10 w-full bg-[#EAE5DC] rounded-[4px] mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : catalogError ? (
          <div className="mt-8 sm:mt-10 max-w-md mx-auto p-6 rounded-xl bg-[#FAF8F3] border border-[#EAE5DC] text-center space-y-3">
            <p className="text-[13.5px] text-[#57534E]">{catalogError}</p>
            <button
              type="button"
              onClick={() => void reloadCatalog()}
              className="inline-flex items-center justify-center px-5 py-2 rounded-[4px] bg-[#171717] text-white text-[13px] font-medium hover:bg-[#2C2A27] transition-colors cursor-pointer"
            >
              Retry Loading Collection
            </button>
          </div>
        ) : displayedProducts.length === 0 ? (
          <p className="mt-10 text-center text-[14px] text-[#77736D]">
            No products are currently published in this collection.
          </p>
        ) : (
          <div className={gridClasses}>
            {displayedProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} priority={idx < 4} />
            ))}
          </div>
        )}

        <div className="mt-9 text-center">
          <button
            type="button"
            onClick={onViewCollectionPage}
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-full border border-[#171717] text-[13px] font-medium text-[#171717] hover:bg-[#171717] hover:text-white transition-colors cursor-pointer"
          >
            Open Full Collection Page
          </button>
        </div>
      </div>
    </section>
  );
};
