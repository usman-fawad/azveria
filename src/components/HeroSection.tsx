import React from 'react';
import { ArrowRight } from 'lucide-react';

interface HeroSectionProps {
  onExploreCollection: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onExploreCollection }) => {
  return (
    <section
      id="home"
      aria-label="AZVERIA Signature Luxury Campaign"
      className="relative w-full min-h-[420px] sm:min-h-[480px] md:h-[520px] lg:h-[580px] xl:h-[620px] bg-[#FAF8F3] overflow-hidden border-b border-[#EAE5DC] flex items-end justify-center"
    >
      {/* Full-Bleed Dominant Hero Photograph */}
      <img
        src="/images/hero/azveria-hero.webp?v=3"
        alt="Romantic couple holding hands over champagne silk fabric, featuring the pink Tulip Bracelet"
        className="absolute inset-0 w-full h-full object-cover object-[60%_45%] md:object-[54%_45%]"
        decoding="async"
        fetchPriority="high"
      />

      {/* Seamless Feathered Champagne-Ivory Gradient for Crisp Text Legibility */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#FAF8F3]/95 via-[#FAF8F3]/68 via-[44%] to-transparent pointer-events-none"
        aria-hidden="true"
      />

      {/* Centered Copy & CTA Directly On Hero Image */}
      <div className="relative z-10 max-w-[920px] w-full mx-auto px-5 sm:px-8 pb-8 sm:pb-11 lg:pb-13 pt-28 text-center animate-fade-slide-up">
        <h1 className="font-serif-luxury text-[30px] sm:text-[40px] lg:text-[48px] font-semibold text-[#171717] leading-[1.12] tracking-[-0.01em] drop-shadow-[0_1px_12px_rgba(250,248,243,0.9)]">
          Jewellery That Tells Your Story
        </h1>
        <p className="mt-3 text-[14px] sm:text-[15.5px] text-[#3E3B37] leading-relaxed max-w-[540px] mx-auto">
          Discover timeless elegance, crafted to make every moment unforgettable.
        </p>
        <div className="mt-6 flex items-center justify-center">
          <button
            type="button"
            onClick={onExploreCollection}
            className="inline-flex items-center justify-center gap-2.5 bg-[#171717] hover:bg-[#2A2825] text-white text-[13px] sm:text-[13.5px] font-medium tracking-[0.06em] px-8 py-3.5 rounded-[4px] shadow-[0_10px_28px_rgba(23,23,23,0.18)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
          >
            <span>Explore Collection</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
