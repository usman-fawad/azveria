import React, { useState } from 'react';
import { Check, ChevronUp, Mail, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandMark } from './BrandMark';
import { PaymentMethodLogos } from './PaymentMethodLogos';

export const Footer: React.FC = () => {
  const {
    navigateHome,
    navigateCollection,
    navigateBestSellers,
    navigateAbout,
    openProductPage,
    showToast,
  } = useStore();

  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubscribed(true);
    setEmail('');
    showToast('Welcome to the AZVERIA Inner Circle.');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-white border-t border-[#EAE5DC] text-[#171717]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10 pt-14 pb-8">
        {/* 4-Column Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand & Socials */}
          <div className="lg:col-span-3 pr-0 lg:pr-2">
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                navigateHome();
              }}
              aria-label="AZVERIA Home"
            >
              <BrandMark size="sm" />
            </a>
            <p className="mt-4 text-[13px] text-[#77736D] leading-[1.7] max-w-[300px]">
              Discover the latest jewellery trends and timeless designs. Explore our carefully
              curated collection of stylish pieces, featuring trending favourites and elegant
              essentials to complement every style and occasion.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              {/* Facebook */}
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="AZVERIA on Facebook"
                className="w-9 h-9 rounded-full bg-[#F5F2EB] hover:bg-[#171717] text-[#171717] hover:text-white flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M13.5 9H16l-.5 3h-2v9h-3.2v-9H8.5V9h1.8V7.2c0-2.1 1.1-3.4 3.6-3.4h2.1v2.9h-1.4c-.8 0-1.1.4-1.1 1.1V9z" />
                </svg>
              </a>
              {/* Instagram */}
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="AZVERIA on Instagram"
                className="w-9 h-9 rounded-full bg-[#F5F2EB] hover:bg-[#171717] text-[#171717] hover:text-white flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-none stroke-current" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
                </svg>
              </a>
              {/* Pinterest */}
              <a
                href="https://pinterest.com"
                target="_blank"
                rel="noreferrer"
                aria-label="AZVERIA on Pinterest"
                className="w-9 h-9 rounded-full bg-[#F5F2EB] hover:bg-[#171717] text-[#171717] hover:text-white flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2C6.5 2 3 5.8 3 10.3c0 2.5 1.3 4.8 3.3 5.6.3.1.5 0 .6-.4l.4-1.6c.1-.3 0-.5-.2-.7-.7-.8-1.1-1.9-1.1-3.1 0-3.2 2.4-6.1 6.3-6.1 3.4 0 5.6 2.1 5.6 5.2 0 3.6-1.8 6.4-4.3 6.4-1.3 0-2.3-1.1-2-2.4.4-1.6 1.1-3.3 1.1-4.5 0-1-.6-1.9-1.7-1.9-1.4 0-2.5 1.4-2.5 3.3 0 1.2.4 2 .4 2l-1.6 6.7c-.4 1.8-.1 4.1 0 4.3 0 .2.2.2.3.1.2-.2 1.7-2.2 2.2-3.9l.8-3.1c.5.9 1.8 1.6 3.1 1.6 4.1 0 7-3.8 7-8.8C21 5.6 17.2 2 12 2z" />
                </svg>
              </a>
              {/* TikTok */}
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noreferrer"
                aria-label="AZVERIA on TikTok"
                className="w-9 h-9 rounded-full bg-[#F5F2EB] hover:bg-[#171717] text-[#171717] hover:text-white flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19.5 6.8a4.7 4.7 0 0 1-3.7-1.9v8.4a5.4 5.4 0 1 1-4.6-5.3v2.8a2.7 2.7 0 1 0 1.9 2.6V2.5h2.7a4.7 4.7 0 0 0 3.7 3.7v.6z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Shop Now */}
          <div className="lg:col-span-2">
            <h3 className="text-[13.5px] font-semibold text-[#171717] mb-4">
              Shop Now
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#77736D]">
              <li>
                <button
                  type="button"
                  onClick={navigateHome}
                  className="hover:text-[#171717] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateCollection('All')}
                  className="hover:text-[#171717] transition-colors cursor-pointer"
                >
                  Signature Collection
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={navigateBestSellers}
                  className="hover:text-[#171717] transition-colors cursor-pointer"
                >
                  Best Sellers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openProductPage('tulip-gemstone-vine-bracelet')}
                  className="hover:text-[#171717] transition-colors cursor-pointer"
                >
                  Tulip Bracelet
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={navigateAbout}
                  className="hover:text-[#171717] transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Support */}
          <div className="lg:col-span-3">
            <h3 className="text-[13.5px] font-semibold text-[#171717] mb-4">
              Customer Support
            </h3>
            <div className="space-y-3 text-[13px] text-[#77736D]">
              <a
                href="tel:+442079460192"
                className="flex items-center gap-2.5 hover:text-[#171717] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#C5A46D] shrink-0" aria-hidden="true" />
                <span>+44 20 7946 0192</span>
              </a>
              <a
                href="mailto:concierge@azveria.com"
                className="flex items-center gap-2.5 hover:text-[#171717] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#C5A46D] shrink-0" aria-hidden="true" />
                <span>concierge@azveria.com</span>
              </a>
            </div>
          </div>

          {/* Column 4: Subscribe To Our Newsletter */}
          <div className="lg:col-span-4">
            <h3 className="text-[13.5px] font-semibold text-[#171717] mb-4">
              Subscribe To Our Newsletter
            </h3>
            <p className="text-[13px] text-[#77736D] leading-relaxed mb-4 max-w-sm">
              Join our newsletter for exclusive updates on new releases, discounts, giveaways,
              and more.
            </p>
            {subscribed ? (
              <div className="p-3.5 rounded-[4px] bg-[#FAF8F3] border border-[#C5A46D]/40 flex items-center gap-2.5 text-[13px] text-[#171717]">
                <Check className="w-4 h-4 text-[#C5A46D] shrink-0" />
                <span>Thank you for subscribing to AZVERIA exclusives.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate>
                <div className="flex flex-col sm:flex-row gap-2">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter your email"
                    className="flex-1 h-11 px-3.5 bg-[#FAF8F3] border border-[#EAE5DC] rounded-[4px] text-[13px] text-[#171717] placeholder:text-[#9E9991] focus:outline-none focus:border-[#C5A46D]"
                  />
                  <button
                    type="submit"
                    className="h-11 px-6 bg-[#171717] hover:bg-[#2C2A27] text-white text-[13px] font-medium rounded-[4px] transition-colors shrink-0 cursor-pointer"
                  >
                    Subscribe
                  </button>
                </div>
                {error && <p className="mt-2 text-[12px] text-[#C93B3B]">{error}</p>}
              </form>
            )}
          </div>
        </div>

        {/* Bottom Copyright, Payment Methods, Back-to-top */}
        <div className="mt-12 pt-6 border-t border-[#EAE5DC] flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[12px] text-[#77736D]">
            &copy; 2026 AZVERIA Jewellery. All Rights Reserved.
          </p>

          <PaymentMethodLogos />

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="w-9 h-9 rounded-full bg-[#F5F2EB] hover:bg-[#171717] text-[#171717] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </footer>
  );
};
