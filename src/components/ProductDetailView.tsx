import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  Heart,
  Play,
  ShoppingBag,
  Star,
  Volume2,
} from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../services/shopifyCart';
import { ProductCard } from './ProductCard';
import { StockStatusPill } from './StockStatusPill';
import { TrustBadgesGrid } from './TrustBadgesSection';

export const ProductDetailView: React.FC = () => {
  const {
    activeProductSlug,
    closeProductPage,
    navigateCollection,
    addToCart,
    toggleWishlist,
    isWishlisted,
    openProductPage,
  } = useStore();

  const product = PRODUCTS.find((p) => p.slug === activeProductSlug);

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string | undefined>(undefined);
  const [activeMedia, setActiveMedia] = useState<{ type: 'image' | 'video'; src: string }>({
    type: 'image',
    src: '',
  });
  const [openAccordion, setOpenAccordion] = useState<'materials' | 'dimensions' | 'care' | null>(
    'materials'
  );
  const [needsSoundTap, setNeedsSoundTap] = useState(false);

  const lookSectionRef = useRef<HTMLElement | null>(null);
  const lookVideoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const lookInViewRef = useRef(false);
  const needsSoundTapRef = useRef(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.availableSizes[0]);
      setSelectedColor(product.availableColors?.[0]?.name);
      setActiveMedia({ type: 'image', src: product.image });
      needsSoundTapRef.current = false;
      setNeedsSoundTap(false);
    }
  }, [product]);

  useEffect(() => {
    const section = lookSectionRef.current;
    if (!section || !product?.lookVideos?.length) return;

    const tryPlayFirstWithSound = () => {
      const firstVideo = lookVideoRefs.current[0];
      const secondVideo = lookVideoRefs.current[1];
      if (secondVideo && !secondVideo.paused) {
        secondVideo.pause();
      }
      if (!firstVideo) return;

      firstVideo.muted = false;
      const playPromise = firstVideo.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            needsSoundTapRef.current = false;
            setNeedsSoundTap(false);
          })
          .catch(() => {
            firstVideo.muted = true;
            needsSoundTapRef.current = true;
            setNeedsSoundTap(true);
            firstVideo.play().catch(() => {});
          });
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        lookInViewRef.current = entry.isIntersecting;

        if (entry.isIntersecting) {
          tryPlayFirstWithSound();
        } else {
          lookVideoRefs.current.forEach((vid) => {
            if (vid && !vid.paused) vid.pause();
          });
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(section);

    const unlockAudioOnFirstGesture = () => {
      const firstVideo = lookVideoRefs.current[0];
      if (!lookInViewRef.current || !needsSoundTapRef.current || !firstVideo) return;
      firstVideo.muted = false;
      firstVideo
        .play()
        .then(() => {
          needsSoundTapRef.current = false;
          setNeedsSoundTap(false);
        })
        .catch(() => {});
    };

    window.addEventListener('touchend', unlockAudioOnFirstGesture, { passive: true });
    window.addEventListener('pointerdown', unlockAudioOnFirstGesture, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('touchend', unlockAudioOnFirstGesture);
      window.removeEventListener('pointerdown', unlockAudioOnFirstGesture);
      lookVideoRefs.current.forEach((vid) => {
        if (vid && !vid.paused) vid.pause();
      });
    };
  }, [product?.id, product?.lookVideos?.length]);

  if (!product) return null;

  const images =
    product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
  const saved = isWishlisted(product.id);
  const pairingSuggestions = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);

  const activeColorObj = product.availableColors?.find((c) => c.name === selectedColor);

  const handleColorSelect = (colorName: string, colorImage: string) => {
    setSelectedColor(colorName);
    setActiveMedia({ type: 'image', src: colorImage });
  };

  return (
    <main className="bg-[#FAF8F3] min-h-screen py-8 sm:py-12 animate-fade-in">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Breadcrumb Back Navigation */}
        <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
          <button
            type="button"
            onClick={closeProductPage}
            className="inline-flex items-center gap-2 text-[13px] font-medium text-[#171717] hover:text-[#C5A46D] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to AZVERIA Collection</span>
          </button>

          <nav aria-label="Breadcrumb" className="text-[12px] text-[#77736D]">
            <span>Home</span>
            <span className="mx-2">/</span>
            <span>{product.category}</span>
            <span className="mx-2">/</span>
            <span className="text-[#171717] font-medium">{product.name}</span>
          </nav>
        </div>

        {/* Main PDP Grid */}
        <div className="bg-white border border-[#EAE5DC] rounded-xl p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Gallery (Images + Video) */}
          <div className="lg:col-span-6 space-y-3.5">
            <div className="aspect-square bg-[#FAF8F3] rounded-lg overflow-hidden border border-[#EAE5DC] relative">
              {activeMedia.type === 'video' && product.video ? (
                <video
                  key={product.video}
                  poster={product.videoPoster || product.image}
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  className="w-full h-full object-contain bg-[#171717]"
                >
                  <source src={product.video} type="video/mp4" />
                </video>
              ) : (
                <img
                  src={activeMedia.src || product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            {(images.length > 1 || product.video) && (
              <div className="flex flex-wrap gap-2.5">
                {images.map((imgUrl, idx) => {
                  const isActive =
                    activeMedia.type === 'image' &&
                    (activeMedia.src || product.image) === imgUrl;
                  const matchedColor = product.availableColors?.find(
                    (c) => c.image === imgUrl
                  );

                  return (
                    <button
                      key={imgUrl + idx}
                      type="button"
                      onClick={() => {
                        setActiveMedia({ type: 'image', src: imgUrl });
                        if (matchedColor) setSelectedColor(matchedColor.name);
                      }}
                      aria-label={
                        matchedColor
                          ? `View ${matchedColor.name}`
                          : `${product.name} view ${idx + 1}`
                      }
                      className={`w-[68px] h-[68px] sm:w-20 sm:h-20 rounded-md overflow-hidden border-2 transition-all cursor-pointer ${
                        isActive
                          ? 'border-[#171717]'
                          : 'border-[#EAE5DC] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={
                          matchedColor
                            ? `${product.name} in ${matchedColor.name}`
                            : `${product.name} view ${idx + 1}`
                        }
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}

                {product.video && (
                  <button
                    type="button"
                    onClick={() => setActiveMedia({ type: 'video', src: product.video! })}
                    aria-label={`Play ${product.name} video`}
                    className={`w-[68px] h-[68px] sm:w-20 sm:h-20 rounded-md overflow-hidden border-2 transition-all relative cursor-pointer ${
                      activeMedia.type === 'video'
                        ? 'border-[#C5A46D]'
                        : 'border-[#EAE5DC] opacity-85 hover:opacity-100'
                    }`}
                  >
                    {product.videoPoster ? (
                      <img
                        src={product.videoPoster}
                        alt={`${product.name} video preview`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <video
                        key={`${product.video}-thumb`}
                        src={`${product.video}#t=2.5`}
                        poster={product.image}
                        muted
                        playsInline
                        preload="metadata"
                        aria-hidden="true"
                        className="w-full h-full object-cover pointer-events-none"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                      <div className="w-7 h-7 rounded-full bg-white/90 text-[#171717] flex items-center justify-center shadow-sm">
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </div>
                    </div>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right Product Info */}
          <div className="lg:col-span-6 flex flex-col">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#77736D]">
              {product.category} &gt; AZVERIA Signature
            </p>
            <h1 className="font-serif-luxury text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#171717] mt-1.5 leading-tight">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-2.5">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-[#D4A359] text-[#D4A359]" />
                ))}
              </div>
              <span className="text-[13px] text-[#77736D]">
                {product.rating} ({product.reviewCount})
              </span>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <span className="text-base text-[#9E9991] line-through">
                {formatPrice(product.originalPrice)}
              </span>
              <span className="text-2xl font-bold text-[#171717]">
                {formatPrice(product.price)}
              </span>
              <span className="bg-[#FDECEC] text-[#C93B3B] text-xs font-semibold px-2.5 py-0.5 rounded">
                Sale {product.discountPercent}% Off
              </span>
            </div>

            <p className="mt-5 text-[14px] text-[#57534E] leading-relaxed">
              {product.description}
            </p>

            {/* Optional Gemstone Colour Swatches */}
            {product.availableColors && product.availableColors.length > 0 && (
              <div className="mt-6">
                <p className="text-[12px] font-semibold uppercase tracking-wider text-[#171717] mb-2.5">
                  {product.category === 'Rings' ? 'Ring Finish' : 'Gemstone Shade'}:{' '}
                  <span className="font-normal text-[#77736D]">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.availableColors.map((col) => {
                    const isSelected = selectedColor === col.name;
                    return (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => handleColorSelect(col.name, col.image)}
                        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12.5px] border transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#171717] bg-[#171717] text-white'
                            : 'border-[#EAE5DC] bg-[#FAF8F3] text-[#171717] hover:border-[#C5A46D]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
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
            <div className="mt-6">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[#171717] mb-2.5">
                Size / Length
              </p>
              <div className="flex flex-wrap gap-2">
                {product.availableSizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 text-[13px] rounded-[4px] border transition-colors cursor-pointer ${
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

            {/* Stock / Highlight Notice */}
            <StockStatusPill product={product} />

            {/* Actions */}
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                disabled={product.inStock === false}
                onClick={() => {
                  if (product.inStock === false) return;
                  addToCart(product, {
                    size: selectedSize,
                    color: selectedColor,
                    image: activeColorObj?.image ?? product.image,
                  });
                }}
                className={`flex-1 h-12 text-[14px] font-medium rounded-[4px] flex items-center justify-center gap-2 transition-colors ${
                  product.inStock === false
                    ? 'bg-[#EDE9E0] text-[#77736D] border border-[#DDD6C8] cursor-not-allowed'
                    : 'bg-[#171717] hover:bg-[#2C2A27] text-white cursor-pointer'
                }`}
              >
                {product.inStock === false ? (
                  <span>Out of Stock</span>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag — {formatPrice(product.price)}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.name)}
                aria-label="Save to wishlist"
                className="w-12 h-12 border border-[#EAE5DC] rounded-[4px] flex items-center justify-center hover:border-[#C5A46D] cursor-pointer"
              >
                <Heart
                  className={`w-5 h-5 ${
                    saved ? 'fill-[#C5A46D] text-[#C5A46D]' : 'text-[#171717]'
                  }`}
                />
              </button>
            </div>

            {/* Trust Badges */}
            <div className="mt-6 pt-5 border-t border-[#EAE5DC]">
              <TrustBadgesGrid compact />
            </div>

            {/* Craftsmanship Accordions */}
            <div className="mt-6 border-t border-[#EAE5DC] divide-y divide-[#EAE5DC]">
              {[
                { key: 'materials' as const, title: 'Materials & Design', content: product.materials },
                { key: 'dimensions' as const, title: 'Dimensions & Fit', content: product.dimensions },
                { key: 'care' as const, title: 'Jewellery Care', content: product.careInstructions },
              ].map((sec) => {
                const isOpen = openAccordion === sec.key;
                return (
                  <div key={sec.key} className="py-3.5">
                    <button
                      type="button"
                      onClick={() => setOpenAccordion((prev) => (prev === sec.key ? null : sec.key))}
                      className="w-full flex items-center justify-between text-left text-[13.5px] font-semibold text-[#171717] cursor-pointer"
                    >
                      <span>{sec.title}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2 text-[13px] text-[#57534E] leading-relaxed">
                        {sec.content}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* This Is How It Looks (Two Styling Videos) */}
        {product.lookVideos && product.lookVideos.length > 0 && (
          <section
            ref={lookSectionRef}
            className="mt-8 sm:mt-10 bg-white border border-[#EAE5DC] rounded-xl p-5 sm:p-7"
          >
            <div className="text-center max-w-xl mx-auto mb-5 sm:mb-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
                WORN ON THE WRIST
              </p>
              <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#171717] mt-1">
                This Is How It Looks
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-5 max-w-[430px] mx-auto">
              {product.lookVideos.map((videoSrc, idx) => (
                <div
                  key={videoSrc}
                  className="relative aspect-[9/16] max-w-[175px] sm:max-w-[200px] w-full mx-auto bg-[#171717] rounded-lg overflow-hidden border border-[#EAE5DC] shadow-sm"
                >
                  <video
                    ref={(el) => {
                      lookVideoRefs.current[idx] = el;
                    }}
                    src={videoSrc}
                    controls
                    loop
                    playsInline
                    preload="metadata"
                    onPlay={() => {
                      lookVideoRefs.current.forEach((other, otherIdx) => {
                        if (otherIdx !== idx && other && !other.paused) {
                          other.pause();
                        }
                      });
                    }}
                    aria-label={`${product.name} styling video ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {idx === 0 && needsSoundTap && (
                    <button
                      type="button"
                      onClick={() => {
                        const firstVideo = lookVideoRefs.current[0];
                        if (firstVideo) {
                          firstVideo.muted = false;
                          firstVideo.play().catch(() => {});
                          needsSoundTapRef.current = false;
                          setNeedsSoundTap(false);
                        }
                      }}
                      className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 bg-black/75 text-white text-[10px] font-medium px-2.5 py-1 rounded-full border border-white/20 backdrop-blur-sm cursor-pointer"
                    >
                      <Volume2 className="w-3 h-3 text-[#C5A46D]" />
                      <span>Tap for sound</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Complete Your Collection */}
        {pairingSuggestions.length > 0 && (
          <section className="mt-14">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#77736D]">
                  RECOMMENDED FOR YOU
                </p>
                <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#171717] mt-1">
                  Pair With
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigateCollection('All')}
                className="text-[13px] font-medium text-[#171717] underline underline-offset-4 hover:text-[#C5A46D] cursor-pointer"
              >
                View All Collection
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
              {pairingSuggestions.map((item) => (
                <div
                  key={item.id}
                  onClick={(e) => {
                    if ((e.target as HTMLElement).closest('button')) return;
                    openProductPage(item.slug);
                  }}
                >
                  <ProductCard product={item} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};
