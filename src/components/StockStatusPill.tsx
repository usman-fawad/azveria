import React from 'react';
import type { Product } from '../types/store';

interface StockStatusPillProps {
  product: Pick<Product, 'inStock' | 'stockNotice'>;
  compact?: boolean;
}

export const StockStatusPill: React.FC<StockStatusPillProps> = ({
  product,
  compact = false,
}) => {
  if (product.inStock === false) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-[4px] bg-[#EDE9E0] border border-[#DDD6C8] font-semibold uppercase tracking-wider text-[#57534E] w-fit ${
          compact ? 'px-3 py-1 text-[11.5px]' : 'mt-5 px-3 py-1.5 text-[12px]'
        }`}
      >
        <span>Out of Stock</span>
      </div>
    );
  }

  if (!product.stockNotice) return null;

  const isLowStock = product.stockNotice.toLowerCase().includes('almost');

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border font-medium w-fit ${
        compact ? 'px-3 py-1 text-[11.5px]' : 'mt-5 px-3.5 py-1.5 text-[12.5px]'
      } ${
        isLowStock
          ? 'bg-[#FFFBEB] border-[#F59E0B]/40 text-[#92400E]'
          : 'bg-[#FAF8F3] border-[#C5A46D]/60 text-[#171717]'
      }`}
    >
      <span
        className={`w-2 h-2 rounded-full shrink-0 ${
          isLowStock ? 'bg-[#D97706]' : 'bg-[#C5A46D]'
        }`}
      />
      <span>{product.stockNotice}</span>
    </div>
  );
};
