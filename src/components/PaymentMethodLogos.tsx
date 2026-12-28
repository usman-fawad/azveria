import React from 'react';

interface PaymentMethodLogosProps {
  compact?: boolean;
}

export const PaymentMethodLogos: React.FC<PaymentMethodLogosProps> = ({
  compact = false,
}) => {
  const heightClass = compact ? 'h-6' : 'h-[26px] sm:h-7';
  const cellClass = compact
    ? 'px-2 py-1 flex items-center justify-center shrink-0'
    : 'px-2.5 sm:px-3 py-1.5 flex items-center justify-center shrink-0';

  return (
    <div
      className="inline-flex items-center bg-[#F4F1EA] border border-[#E3DDD2] rounded-[4px] divide-x divide-[#DFD9CE] max-w-full overflow-x-auto no-scrollbar"
      aria-label="Accepted payment methods: Easypaisa, JazzCash, Visa, Mastercard, PayPak"
    >
      {/* Easypaisa */}
      <div className={cellClass} title="Easypaisa">
        <svg viewBox="0 0 36 36" className={`${heightClass} w-auto`} aria-hidden="true">
          <path
            d="M19.5 4.2c-8.2 0-14 5.2-15.2 12.1 4.2 3.8 9.2 5.4 14.3 5.4 7.7 0 12.7-4.1 12.7-9.3 0-5-5-8.2-11.8-8.2zm-1.1 11.4c-3 0-5.4-.9-7.1-2.5 1.3-2.5 3.9-4.1 7.2-4.1 3.7 0 6.2 1.6 6.2 3.6 0 1.8-2.6 3-6.3 3z"
            fill="#2D2B36"
          />
          <path
            d="M3.6 18.8c0 7.1 6.7 13 15.2 13 5.5 0 10.6-2.8 13.5-7.4l-5.1-2.9c-1.8 2.6-4.9 4.2-8.4 4.2-5.9 0-10.9-3.2-14.2-8.5-.6.6-1 1.1-1 1.6z"
            fill="#11AE4B"
          />
        </svg>
      </div>

      {/* JazzCash */}
      <div className={cellClass} title="JazzCash">
        <svg viewBox="0 0 38 32" className={`${heightClass} w-auto`} aria-hidden="true">
          <path
            d="M32.4 7.3c.6.4.4 1-.2 1.2-4.6 1.8-6.6 4.7-6.6 8s2 6.2 6.6 8c.6.2.8.8.2 1.2-2.7 2.2-6.1 3.3-9.8 3.3-6.6 0-11.8-4.7-11.8-12.5S16 4 22.6 4c3.7 0 7.1 1.1 9.8 3.3z"
            fill="#E31E24"
          />
          <path
            d="M11 4.2c1.1-.4 2.1.2 3.2 1.2 4.3 3.4 6.7 7.1 6.7 11.4 0 5.9-4.5 11.5-15.4 11.8-1.4 0-2.6-.7-2.7-1.7-.1-1 .9-1.6 2-2.2 3.7-2 5.2-4.8 5.2-9.5V6.8c0-1.3.2-2.2 1-2.6z"
            fill="#F5BA00"
          />
        </svg>
      </div>

      {/* VISA */}
      <div className={cellClass} title="VISA">
        <svg viewBox="0 0 68 24" className={`${heightClass} w-auto`} aria-hidden="true">
          <path
            d="M7.2 6.4L12.6 20h3.6L22.6 4h-4l-4.1 10.8L10.3 5.2c-.3-.7-.8-1.2-1.8-1.2H2.2l-.1.6c1.5.3 3.2.9 4.2 1.4.6.3.8.5.9.8z"
            fill="#0E4595"
          />
          <path
            d="M2.2 4h6.3c1 0 1.5.5 1.8 1.2l2.1 6.4c-1.5-2.7-4.5-6-10.2-7z"
            fill="#F7A600"
          />
          <text
            x="45.5"
            y="19.5"
            textAnchor="middle"
            fill="#0E4595"
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="20.5"
            fontWeight="800"
            fontStyle="italic"
            letterSpacing="-0.5"
          >
            ISA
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
        <svg viewBox="0 0 66 36" className={`${heightClass} w-auto`} aria-hidden="true">
          {/* Dark Green upper-right loop */}
          <path
            d="M36.5 6.8a5.2 5.2 0 1 0 5.2 5.2V3.8"
            fill="none"
            stroke="#10552C"
            strokeWidth="3.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Teal lower-left loop */}
          <path
            d="M29.8 18.2a5.2 5.2 0 1 0-5.2-5.2v8.2"
            fill="none"
            stroke="#00767F"
            strokeWidth="3.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Two-tone stacked paypak text */}
          <text
            x="33"
            y="32.5"
            textAnchor="middle"
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="12.5"
            fontWeight="700"
            letterSpacing="0.2"
          >
            <tspan fill="#00767F">pay</tspan>
            <tspan fill="#10552C">pak</tspan>
          </text>
        </svg>
      </div>
    </div>
  );
};
