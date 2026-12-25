import React from 'react';
import { PRODUCTS } from '../data/catalog';
import { ProductCard } from './ProductCard';

interface CelineCollectionSectionProps {
  onViewCollectionPage: () => void;
}

export const CelineCollectionSection: React.FC<CelineCollectionSectionProps> = ({
  onViewCollectionPage,
}) => {
  const gridClasses =
    PRODUCTS.length === 1
      ? 'mt-8 sm:mt-10 max-w-[320px] mx-auto animate-fade-in'
      : PRODUCTS.length === 2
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

        {/* Product Grid */}
        <div className={gridClasses}>
          {PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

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
