import React, { useId } from 'react';

interface PaymentMethodLogosProps {
  compact?: boolean;
}

export const PaymentMethodLogos: React.FC<PaymentMethodLogosProps> = ({
  compact = false,
}) => {
  const clipId = useId();
  const heightClass = compact ? 'h-6' : 'h-[26px] sm:h-7';
  const cellClass = compact
    ? 'px-2 py-1 flex items-center justify-center shrink-0'
    : 'px-2.5 sm:px-3 py-1.5 flex items-center justify-center shrink-0';

  return (
    <div
      className="inline-flex items-center bg-[#F4F1EA] border border-[#E3DDD2] rounded-[4px] divide-x divide-[#DFD9CE] max-w-full overflow-x-auto no-scrollbar"
      aria-label="Accepted payment methods: Easypaisa, JazzCash, Visa, Mastercard, PayPak, UnionPay"
    >
      {/* Easypaisa */}
      <div className={cellClass} title="Easypaisa">
        <svg viewBox="0 0 32 32" className={`${heightClass} w-auto`} aria-hidden="true">
          <path
            d="M27.2 14.5c0-6-4.7-10.4-11.2-10.4C9.2 4.1 4.2 8.9 4.2 15.6c0 2.2.6 4.2 1.6 5.8l5.7-2.3c-.3-.7-.5-1.4-.5-2.2h15.9c.2-.8.3-1.6.3-2.4zm-15.4-1.3c.7-2.5 2.4-4 4.6-4s4 1.5 4.5 4h-9.1z"
            fill="#262930"
          />
          <path
            d="M7.3 22.7c2.6 3.5 6.9 5.2 11.6 4 3.3-.9 6.2-3 7.7-5.8l-4.8-2.5c-1.1 1.8-2.9 3.2-5.1 3.8-2.8.8-5.8-.2-7.4-2.2l-2 2.7z"
            fill="#0CB14B"
          />
        </svg>
      </div>

      {/* JazzCash */}
      <div className={cellClass} title="JazzCash">
        <svg viewBox="0 0 34 30" className={`${heightClass} w-auto`} aria-hidden="true">
          <path
            d="M10.4 4.4c1.9 0 3.8 3 3.8 9.6 0 6.7-3.6 11-9.8 11-.8 0-1.1-.8-.3-1.4 3.7-2.6 4.8-6.6 4.8-12.1 0-3.7-.6-7.1 1.5-7.1z"
            fill="#F9B800"
          />
          <path
            d="M28.6 5.4c-6.8-1.5-12.6 3.2-12.6 9.6s5.8 11.1 12.6 9.6c-4.8-1.6-7.5-5.3-7.5-9.6s2.7-8 7.5-9.6z"
            fill="#E30613"
          />
        </svg>
      </div>

      {/* VISA */}
      <div className={cellClass} title="VISA">
        <svg viewBox="0 0 54 24" className={`${heightClass} w-auto`} aria-hidden="true">
          <path d="M3.5 6.2h5.2l1.8 1.4-3-.2-4-1.2z" fill="#1A1F71" />
          <text
            x="29"
            y="18"
            textAnchor="middle"
            fill="#1A1F71"
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="16.5"
            fontWeight="800"
            fontStyle="italic"
            letterSpacing="-0.4"
          >
            VISA
          </text>
        </svg>
      </div>

      {/* Mastercard */}
      <div className={cellClass} title="Mastercard">
        <svg viewBox="0 0 42 30" className={`${heightClass} w-auto`} aria-hidden="true">
          <circle cx="15" cy="11.5" r="8.8" fill="#EB001B" />
          <circle cx="27" cy="11.5" r="8.8" fill="#F79E1B" fillOpacity="0.92" />
          <path
            d="M21 4.6a8.8 8.8 0 0 1 0 13.8 8.8 8.8 0 0 1 0-13.8z"
            fill="#FF5F00"
          />
          <text
            x="21"
            y="27.5"
            textAnchor="middle"
            fill="#171717"
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="6.8"
            fontWeight="600"
          >
            mastercard
          </text>
        </svg>
      </div>

      {/* PayPak */}
      <div className={cellClass} title="PayPak">
        <svg viewBox="0 0 76 26" className={`${heightClass} w-auto`} aria-hidden="true">
          <g
            transform="rotate(20 14 13)"
            fill="none"
            stroke="#00796B"
            strokeWidth="2.3"
            strokeLinecap="round"
          >
            <circle cx="11" cy="12" r="4.6" />
            <path d="M6.4 12v10.5" />
            <circle cx="18" cy="10" r="4.6" />
            <path d="M13.4 10v10.5" />
          </g>
          <text
            x="27.5"
            y="16.8"
            fill="#00796B"
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="12"
            fontWeight="600"
            letterSpacing="-0.2"
          >
            paypak
          </text>
        </svg>
      </div>

      {/* UnionPay */}
      <div className={cellClass} title="UnionPay">
        <svg viewBox="0 0 54 28" className={`${heightClass} w-auto`} aria-hidden="true">
          <defs>
            <clipPath id={clipId}>
              <path d="M8.5 2h40.5a2.8 2.8 0 0 1 2.7 3.5l-4 17.6A3 3 0 0 1 44.8 25.5H4.3a2.8 2.8 0 0 1-2.7-3.5l4-17.6A3 3 0 0 1 8.5 2z" />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clipId})`}>
            <rect x="0" y="0" width="19" height="28" fill="#E21836" />
            <rect x="18" y="0" width="17" height="28" fill="#00447C" />
            <rect x="34" y="0" width="22" height="28" fill="#007B84" />
          </g>
          <text
            x="27"
            y="15.2"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="9"
            fontWeight="700"
            fontStyle="italic"
          >
            UnionPay
          </text>
          <text
            x="27"
            y="22.2"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="5.4"
            fontWeight="600"
          >
            银联
          </text>
        </svg>
      </div>
    </div>
  );
};
