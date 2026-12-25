import React from 'react';
import { ArrowLeft, Check, Gem, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const PILLARS = [
  {
    icon: Gem,
    title: 'Thoughtful Craftsmanship',
    description:
      'Every silhouette balances timeless elegance with modern simplicity so each piece effortlessly complements your style.',
  },
  {
    icon: ShieldCheck,
    title: 'Built to Last',
    description:
      'Finished over waterproof, hypoallergenic stainless steel so your favourite jewellery stays luminous through every day.',
  },
  {
    icon: Check,
    title: 'Customer First',
    description:
      'Expedited shipping, transparent service, and risk-free returns — if you are not delighted, we make it right.',
  },
];

export const AboutUsPage: React.FC = () => {
  const { navigateHome, navigateCollection } = useStore();

  return (
    <main className="bg-white flex-1 py-10 sm:py-14 lg:py-16 animate-fade-in border-t border-[#EAE5DC]">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Top Breadcrumb */}
        <div className="mb-8 flex items-center justify-between flex-wrap gap-3">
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
            <span className="text-[#171717] font-medium">About Us</span>
          </nav>
        </div>

        {/* Welcome Header */}
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="font-serif-luxury text-[32px] sm:text-[42px] font-semibold text-[#171717] leading-tight">
            Welcome To AZVERIA
          </h1>
          <p className="mt-3 text-[15px] text-[#77736D] leading-relaxed">
            Timeless elegance and modern style, crafted to celebrate{' '}
            <span className="text-[#C5A46D] font-semibold">
              Jewellery That Tells Your Story
            </span>
            .
          </p>
        </div>

        {/* 2-Column Editorial Story Block (Story Left + Luxury Image Right) */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-serif-luxury text-[24px] sm:text-[28px] font-semibold text-[#171717]">
              Our Story
            </h2>
            <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#C5A46D]">
              Jewellery That Tells Your Story
            </p>

            <div className="space-y-3.5 text-[14px] text-[#57534E] leading-[1.75]">
              <p>
                We believe jewellery is more than just an accessory. It&apos;s a reflection of
                personality, a way to express individuality, and a beautiful part of life&apos;s
                little moments.
              </p>
              <p>
                Our journey began with a simple vision: to bring together timeless elegance and
                modern style through thoughtfully curated jewellery designs.
              </p>
              <p>
                Every piece in our collection is chosen with an appreciation for beauty,
                simplicity, and the little details that make a difference. From everyday
                essentials to special occasion favourites, we celebrate jewellery that
                complements your style and makes you feel uniquely you.
              </p>
              <p>
                We believe true elegance never needs to be loud. It&apos;s found in the
                details, the confidence you carry, and the memories attached to the pieces you
                love.
              </p>
              <p className="font-semibold text-[#171717] pt-1">
                Our Story. Your Style. Your Moments.
              </p>
              <p className="text-[#171717]">Thank you for being part of our journey.</p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigateCollection('All')}
                className="inline-flex items-center justify-center px-6 py-3 bg-[#171717] hover:bg-[#2C2A27] text-white text-[13px] font-medium rounded-[4px] transition-colors cursor-pointer"
              >
                Explore Signature Collection
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-xl overflow-hidden border border-[#EAE5DC] shadow-[0_14px_34px_rgba(23,23,23,0.08)] bg-[#FAF8F3]">
              <img
                src="/images/hero/azveria-hero.webp"
                alt="AZVERIA handcrafted gemstone jewellery worn in an intimate everyday moment"
                className="w-full aspect-[16/11] object-cover object-[56%_center]"
              />
            </div>
          </div>
        </div>

        {/* Bottom Centered 3-Card Section: What We Stand For */}
        <section className="mt-16 sm:mt-20 pt-10 border-t border-[#EAE5DC]">
          <h2 className="font-serif-luxury text-[24px] sm:text-[30px] font-semibold text-[#171717] text-center">
            What We Stand For
          </h2>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="bg-[#FAF8F3]/60 border border-[#EAE5DC] rounded-xl p-6 sm:p-7 text-center flex flex-col items-center shadow-[0_4px_18px_rgba(23,23,23,0.03)]"
                >
                  <Icon
                    className="w-6 h-6 text-[#C5A46D] stroke-[1.7] mb-3.5"
                    aria-hidden="true"
                  />
                  <h3 className="text-[14.5px] font-bold text-[#171717] mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-[12.5px] text-[#77736D] leading-relaxed max-w-[260px]">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
};
