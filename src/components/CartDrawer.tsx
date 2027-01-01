import React, { useEffect, useState } from 'react';
import {
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice, getOptimizedShopifyImageUrl, warmOrigin } from '../services/shopifyCart';
import { appendMetaAttributionToCheckoutUrl } from '../services/metaPixel';
import { TrustBadgesGrid } from './TrustBadgesSection';
import { PaymentMethodLogos } from './PaymentMethodLogos';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    checkoutUrl,
    isCartMutating,
    mutatingLineId,
    cartError,
    clearCartError,
    pricing,
    totalBagCount,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    flushPendingCartAndGetCheckoutUrl,
    getFastCheckoutUrl,
    prepareCheckout,
  } = useStore();

  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    if (!isCartOpen) {
      setIsRedirecting(false);
      clearCartError();
    }
  }, [isCartOpen, clearCartError]);

  useEffect(() => {
    if (!isCartOpen) return;
    warmOrigin(checkoutUrl || 'https://checkout.azveria.com');
  }, [isCartOpen, checkoutUrl]);

  if (!isCartOpen) return null;

  const currency = pricing.currencyCode || 'PKR';

  const handleClose = () => {
    if (isRedirecting) return;
    clearCartError();
    closeCart();
  };

  const handleProceedToCheckout = async () => {
    if (isRedirecting || cart.length === 0) return;

    const fastCheckoutUrl = getFastCheckoutUrl();
    if (fastCheckoutUrl && fastCheckoutUrl.startsWith('https://')) {
      setIsRedirecting(true);
      window.location.assign(appendMetaAttributionToCheckoutUrl(fastCheckoutUrl));
      return;
    }

    setIsRedirecting(true);
    const liveCheckoutUrl = await flushPendingCartAndGetCheckoutUrl();
    if (liveCheckoutUrl && liveCheckoutUrl.startsWith('https://')) {
      window.location.assign(appendMetaAttributionToCheckoutUrl(liveCheckoutUrl));
    } else {
      setIsRedirecting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] animate-fade-in"
        onClick={handleClose}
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
            onClick={handleClose}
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
        ) : (
          <>
            {/* Cart Line Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 luxury-scroll">
              {cart.map((item) => {
                const lineTotal = item.unitPrice * item.quantity;
                const lineOriginal = item.originalPrice * item.quantity;
                const isOptimistic = item.lineId.startsWith('optimistic:');
                const isLineBusy = isCartMutating && mutatingLineId === item.lineId;
                const variantLabel = item.variantTitle || item.selectedColor;
                const itemCurrency = item.currencyCode || currency;

                return (
                  <div
                    key={item.lineId}
                    className={`flex gap-3.5 pb-4 border-b border-[#EAE5DC] transition-opacity ${
                      isLineBusy ? 'opacity-65' : ''
                    }`}
                  >
                    <img
                      src={getOptimizedShopifyImageUrl(item.image, 180)}
                      alt={item.name}
                      decoding="async"
                      className="w-20 h-20 rounded-md object-cover bg-[#FAF8F3] border border-[#EAE5DC] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif-luxury text-[14px] font-medium text-[#171717] leading-snug">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          disabled={isRedirecting || isOptimistic}
                          onClick={() => void removeFromCart(item.lineId)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#9E9991] hover:text-[#C93B3B] p-0.5 cursor-pointer disabled:opacity-40"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {variantLabel && (
                        <p className="text-[11.5px] text-[#77736D] mt-0.5">
                          {variantLabel}
                        </p>
                      )}

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#EAE5DC] rounded-[4px] bg-[#FAF8F3]">
                          <button
                            type="button"
                            disabled={isRedirecting || isOptimistic}
                            onClick={() => void updateQuantity(item.lineId, -1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 flex items-center justify-center text-[#171717] hover:bg-white cursor-pointer disabled:opacity-40"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-[12.5px] font-semibold">
                            {isLineBusy ? (
                              <Loader2 className="w-3 h-3 animate-spin mx-auto" />
                            ) : (
                              item.quantity
                            )}
                          </span>
                          <button
                            type="button"
                            disabled={isRedirecting || isOptimistic}
                            onClick={() => void updateQuantity(item.lineId, 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 flex items-center justify-center text-[#171717] hover:bg-white cursor-pointer disabled:opacity-40"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="text-right">
                          {lineOriginal > lineTotal && (
                            <span className="block text-[11px] text-[#9E9991] line-through">
                              {formatPrice(lineOriginal, itemCurrency)}
                            </span>
                          )}
                          <span className="text-[14px] font-bold text-[#171717]">
                            {formatPrice(lineTotal, itemCurrency)}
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
                  <span>{formatPrice(pricing.subtotal, currency)}</span>
                </div>
                {pricing.totalSavingsFromCompareAt > 0 && (
                  <div className="flex justify-between text-[#15803D] font-semibold">
                    <span>You Save</span>
                    <span>{formatPrice(pricing.totalSavingsFromCompareAt, currency)}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-[#EAE5DC] flex justify-between text-[16px] font-bold text-[#171717]">
                  <span>Total</span>
                  <span>{formatPrice(pricing.subtotal, currency)}</span>
                </div>
              </div>

              <div className="pt-3 pb-1 border-t border-[#EAE5DC]">
                <TrustBadgesGrid compact />
              </div>

              {cartError && (
                <p
                  role="alert"
                  className="text-[12px] text-[#C93B3B] bg-[#C93B3B]/8 border border-[#C93B3B]/25 rounded-[4px] px-3 py-2"
                >
                  {cartError}
                </p>
              )}

              <button
                type="button"
                disabled={isRedirecting}
                onMouseEnter={prepareCheckout}
                onFocus={prepareCheckout}
                onPointerDown={prepareCheckout}
                onClick={() => void handleProceedToCheckout()}
                className={`w-full h-12 text-white text-[13.5px] font-medium tracking-wide rounded-[4px] transition-colors flex items-center justify-center gap-2 ${
                  isRedirecting
                    ? 'bg-[#2C2A27] opacity-85 cursor-wait'
                    : 'bg-[#171717] hover:bg-[#2C2A27] cursor-pointer'
                }`}
              >
                {isRedirecting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Redirecting to Checkout...</span>
                  </>
                ) : (
                  <span>Proceed to Checkout</span>
                )}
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
