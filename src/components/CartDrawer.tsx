import React, { useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  SHOPIFY_CONFIG,
  buildShopifyCheckoutPayload,
  formatPrice,
} from '../services/shopifyCart';
import { TrustBadgesGrid } from './TrustBadgesSection';
import { PaymentMethodLogos } from './PaymentMethodLogos';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    pricing,
    totalBagCount,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
  } = useStore();

  const [showCheckoutPreview, setShowCheckoutPreview] = useState(false);
  const [showPayloadJson, setShowPayloadJson] = useState(false);

  if (!isCartOpen) return null;

  const shopifyPayload = buildShopifyCheckoutPayload(cart);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] animate-fade-in"
        onClick={() => {
          setShowCheckoutPreview(false);
          closeCart();
        }}
      />

      <div className="relative w-full max-w-[440px] bg-white h-full shadow-2xl flex flex-col z-10 animate-slide-right">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#EAE5DC] flex items-center justify-between bg-[#FAF8F3]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#171717]" />
            <h2 className="font-serif-luxury text-lg font-semibold text-[#171717]">
              Your Shopping Bag ({totalBagCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowCheckoutPreview(false);
              closeCart();
            }}
            aria-label="Close shopping bag"
            className="p-1.5 text-[#171717] hover:text-[#C5A46D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>



        {/* Drawer Body */}
        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col justify-between overflow-y-auto">
            <div className="flex-1 flex flex-col items-center justify-center px-8 py-10 text-center">
              <div className="w-16 h-16 rounded-full bg-[#FAF8F3] border border-[#EAE5DC] flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#77736D] stroke-[1.4]" />
              </div>
              <h3 className="font-serif-luxury text-xl text-[#171717] font-medium">
                Your bag is currently empty
              </h3>
              <p className="mt-2 text-[13px] text-[#77736D] max-w-xs leading-relaxed">
                Explore The Signature Collection to find pieces crafted to make every moment
                unforgettable.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-6 px-7 py-3 bg-[#171717] text-white text-[13px] font-medium rounded-[4px] hover:bg-[#2C2A27] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
            <div className="px-4 sm:px-5 py-4 bg-[#FAF8F3] border-t border-[#EAE5DC] shrink-0">
              <TrustBadgesGrid compact />
            </div>
          </div>
        ) : showCheckoutPreview ? (
          /* Honest Shopify Checkout Integration Preview (No Fake Payment Success) */
          <div className="flex-1 overflow-y-auto p-6 space-y-5 luxury-scroll bg-[#FAF8F3]">
            <button
              type="button"
              onClick={() => setShowCheckoutPreview(false)}
              className="text-[12.5px] font-medium text-[#171717] underline underline-offset-4 hover:text-[#C5A46D] cursor-pointer"
            >
              &larr; Back to Shopping Bag
            </button>

            <div className="p-5 bg-white border border-[#EAE5DC] rounded-lg space-y-3">
              <div className="flex items-center gap-2 text-[#171717]">
                <CheckCircle2 className="w-5 h-5 text-[#C5A46D]" />
                <h3 className="font-serif-luxury text-lg font-semibold">
                  Shopify Checkout Integration Ready
                </h3>
              </div>
              <p className="text-[13px] text-[#57534E] leading-relaxed">
                This storefront prepares a verified Shopify Storefront API{' '}
                <code className="px-1.5 py-0.5 bg-[#FAF8F3] border border-[#EAE5DC] rounded text-[11px]">
                  cartCreate
                </code>{' '}
                payload. No live charge or fake order confirmation is generated until you
                configure{' '}
                <code className="px-1 py-0.5 bg-[#FAF8F3] rounded text-[11px]">
                  VITE_SHOPIFY_STORE_DOMAIN
                </code>{' '}
                and{' '}
                <code className="px-1 py-0.5 bg-[#FAF8F3] rounded text-[11px]">
                  VITE_SHOPIFY_STOREFRONT_TOKEN
                </code>
                .
              </p>
              <div className="p-3 bg-[#FAF8F3] rounded border border-[#EAE5DC] text-[12px] text-[#57534E]">
                Storefront Status:{' '}
                <span className="font-semibold text-[#171717]">
                  {SHOPIFY_CONFIG.isLiveConfigured
                    ? `Connected (${SHOPIFY_CONFIG.storeDomain})`
                    : 'Preview Mode (Awaiting Storefront Credentials)'}
                </span>
              </div>
            </div>

            <div className="p-5 bg-white border border-[#EAE5DC] rounded-lg space-y-2.5 text-[13px]">
              <h4 className="font-semibold text-[#171717] pb-2 border-b border-[#EAE5DC]">
                Order Summary
              </h4>
              <div className="flex justify-between text-[#57534E]">
                <span>Bag Merchandise ({totalBagCount} items)</span>
                <span>{formatPrice(pricing.subtotal)}</span>
              </div>
              {pricing.totalSavingsFromCompareAt > 0 && (
                <div className="flex justify-between text-[#15803D] font-medium">
                  <span>Seasonal Savings</span>
                  <span>-{formatPrice(pricing.totalSavingsFromCompareAt)}</span>
                </div>
              )}

              <div className="pt-2.5 border-t border-[#EAE5DC] flex justify-between text-[15px] font-bold text-[#171717]">
                <span>Estimated Checkout Total</span>
                <span>{formatPrice(pricing.subtotal)}</span>
              </div>
            </div>

            <div className="bg-white border border-[#EAE5DC] rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => setShowPayloadJson((prev) => !prev)}
                className="w-full px-4 py-3 flex items-center justify-between text-[12.5px] font-medium text-[#171717] hover:bg-[#FAF8F3] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-[#C5A46D]" />
                  <span>Inspect Shopify Storefront Payload</span>
                </span>
                <span>{showPayloadJson ? 'Hide' : 'Show'}</span>
              </button>
              {showPayloadJson && (
                <pre className="p-4 text-[11px] bg-[#171717] text-[#EAE5DC] overflow-x-auto max-h-60">
                  {JSON.stringify(shopifyPayload, null, 2)}
                </pre>
              )}
            </div>

            <div className="p-4 bg-white border border-[#EAE5DC] rounded-lg space-y-3">
              <TrustBadgesGrid compact />
              <div className="pt-2.5 border-t border-[#EAE5DC] flex justify-center">
                <PaymentMethodLogos compact />
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Cart Line Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 luxury-scroll">
              {cart.map((item) => {
                const lineTotal = item.unitPrice * item.quantity;
                const lineOriginal = item.originalPrice * item.quantity;

                return (
                  <div
                    key={item.lineId}
                    className="flex gap-3.5 pb-4 border-b border-[#EAE5DC]"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 rounded-md object-cover bg-[#FAF8F3] border border-[#EAE5DC] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif-luxury text-[14px] font-medium text-[#171717] leading-snug">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.lineId)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#9E9991] hover:text-[#C93B3B] p-0.5 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-[11.5px] text-[#77736D] mt-0.5">
                        {item.selectedColor ? `${item.selectedColor} · ` : ''}
                        {item.selectedFinish} · {item.selectedSize}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#EAE5DC] rounded-[4px] bg-[#FAF8F3]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.lineId, -1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 flex items-center justify-center text-[#171717] hover:bg-white cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-[12.5px] font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.lineId, 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 flex items-center justify-center text-[#171717] hover:bg-white cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="text-right">
                          {lineOriginal > lineTotal && (
                            <span className="block text-[11px] text-[#9E9991] line-through">
                              {formatPrice(lineOriginal)}
                            </span>
                          )}
                          <span className="text-[14px] font-bold text-[#171717]">
                            {formatPrice(lineTotal)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Totals & Checkout Footer */}
            <div className="p-5 sm:p-6 bg-[#FAF8F3] border-t border-[#EAE5DC] space-y-3 shrink-0">
              <div className="space-y-1.5 text-[13px]">
                <div className="flex justify-between text-[#57534E]">
                  <span>Subtotal</span>
                  <span>{formatPrice(pricing.subtotal)}</span>
                </div>
                {pricing.totalSavingsFromCompareAt > 0 && (
                  <div className="flex justify-between text-[#15803D] font-semibold">
                    <span>You Save</span>
                    <span>{formatPrice(pricing.totalSavingsFromCompareAt)}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-[#EAE5DC] flex justify-between text-[16px] font-bold text-[#171717]">
                  <span>Total</span>
                  <span>{formatPrice(pricing.subtotal)}</span>
                </div>
              </div>

              <div className="pt-3 pb-1 border-t border-[#EAE5DC]">
                <TrustBadgesGrid compact />
              </div>

              <button
                type="button"
                onClick={() => setShowCheckoutPreview(true)}
                className="w-full h-12 bg-[#171717] hover:bg-[#2C2A27] text-white text-[13.5px] font-medium tracking-wide rounded-[4px] transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>

              <div className="pt-1 flex justify-center">
                <PaymentMethodLogos compact />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
