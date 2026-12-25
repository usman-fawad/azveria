import React from 'react';
import { CreditCard, Lock, ShieldCheck } from 'lucide-react';

const TRUST_ITEMS = [
  {
    icon: Lock,
    title: 'Expedited Shipping',
    description: 'Customs and duties taxes included.',
  },
  {
    icon: ShieldCheck,
    title: 'Risk-Free Guarantee',
    description: 'Buy knowing your purchase comes with zero-risk returns.',
  },
  {
    icon: CreditCard,
    title: 'Secure payment',
    description: 'Payment info is encrypted and processed securely.',
  },
];

interface TrustBadgesGridProps {
  compact?: boolean;
}

export const TrustBadgesGrid: React.FC<TrustBadgesGridProps> = ({ compact = false }) => (
  <div
    className={`grid grid-cols-3 text-center items-start ${
      compact ? 'gap-2 sm:gap-4' : 'gap-2 sm:gap-7'
    }`}
  >
    {TRUST_ITEMS.map((item) => {
      const Icon = item.icon;
      return (
        <div
          key={item.title}
          className={`flex flex-col items-center ${compact ? 'px-0.5' : 'px-0.5 sm:px-2'}`}
        >
          <Icon
            className={`text-[#C5A46D] stroke-[1.7] ${
              compact
                ? 'w-4 h-4 sm:w-[18px] sm:h-[18px] mb-1.5 sm:mb-2'
                : 'w-4 h-4 sm:w-5 sm:h-5 mb-1.5 sm:mb-2.5'
            }`}
            aria-hidden="true"
          />
          <p
            className={`font-bold text-[#171717] mb-0.5 sm:mb-1 leading-tight ${
              compact ? 'text-[10px] sm:text-[11.5px]' : 'text-[10.5px] sm:text-[12.5px]'
            }`}
          >
            {item.title}
          </p>
          <p
            className={`text-[#77736D] leading-[1.35] sm:leading-[1.45] ${
              compact
                ? 'text-[9px] sm:text-[10.5px] max-w-[115px] sm:max-w-[165px]'
                : 'text-[9.5px] sm:text-[11px] max-w-[110px] sm:max-w-[205px]'
            }`}
          >
            {item.description}
          </p>
        </div>
      );
    })}
  </div>
);

export const TrustBadgesSection: React.FC = () => {
  return (
    <section
      aria-label="AZVERIA Shipping, Guarantee, and Security"
      className="bg-white py-5 sm:py-7 border-t border-[#EAE5DC]"
    >
      <div className="max-w-[820px] mx-auto px-2.5 sm:px-6">
        <TrustBadgesGrid />
      </div>
    </section>
  );
};
