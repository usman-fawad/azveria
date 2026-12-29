import type { ProductLookItem } from '../types/store';

export const DEFAULT_PRODUCT_MATERIALS =
  'Each piece is selected with attention to its design, details, and overall appearance. Explore the collection featuring a variety of styles to complement your personal taste.';

export const DEFAULT_PRODUCT_DIMENSIONS =
  'Please refer to the variant options and product details above for sizing and fit information before placing your order.';

export const DEFAULT_PRODUCT_CARE =
  'Handle each piece with care. Store separately in a dry place and avoid direct contact with perfumes, lotions, and harsh chemicals.';

export interface HandleMediaExtras {
  video?: string;
  lookVideos?: string[];
}

/**
 * Optional local lookbook videos keyed by Shopify product handle.
 * Never defines mock products or prices.
 */
export const SHOPIFY_HANDLE_MEDIA_EXTRAS: Record<string, HandleMediaExtras> = {
  'tulip-bracelet': {
    video: '/videos/tulip-bracelet-look-2.mp4',
    lookVideos: ['/videos/tulip-bracelet-look-1.mp4', '/videos/tulip-bracelet-look-2.mp4'],
  },
};

export const PRODUCT_LOOKS: ProductLookItem[] = [
  {
    id: 'look-1',
    image: '/images/looks/look-1.webp',
    alt: 'Four-heart filigree gold collar necklace styled with white lace attire',
  },
  {
    id: 'look-2',
    image: '/images/looks/look-2.webp',
    alt: 'Long pearl linear drop earring styled in warm daylight',
  },
  {
    id: 'look-3',
    image: '/images/looks/look-3.webp',
    alt: 'Four-leaf openwork heart pendant necklace on rose embroidered attire',
  },
  {
    id: 'look-4',
    image: '/images/looks/look-4.webp',
    alt: 'Sculpted gold heart pendant necklace styled on dark embroidered dress',
  },
  {
    id: 'look-5',
    image: '/images/looks/look-5.webp',
    alt: 'Delicate pastel crystal flower bracelet paired with polished gold band ring',
  },
  {
    id: 'look-6',
    image: '/images/looks/look-6.webp',
    alt: 'Sculpted gold knot earring with luminous baroque pearl drop',
  },
  {
    id: 'look-7',
    image: '/images/looks/look-7.webp',
    alt: 'Pavé crystal bow stud earring with luminous baroque pearl drop',
  },
  {
    id: 'look-8',
    image: '/images/looks/look-8.webp',
    alt: 'Double-halo cushion-cut crystal drop earrings worn on dark silk attire',
  },
];

export interface SupportTopicContent {
  title: string;
  subtitle: string;
  sections: Array<{ heading: string; body: string }>;
}

export const SUPPORT_TOPICS: Record<string, SupportTopicContent> = {
  shipping: {
    title: 'Shipping & Delivery',
    subtitle: 'Transparent delivery updates and order tracking.',
    sections: [
      {
        heading: 'Processing & Dispatch',
        body: 'Orders are prepared and dispatched once confirmed. Processing and delivery timelines may vary depending on destination, courier availability, and order volume.',
      },
      {
        heading: 'Order Tracking',
        body: 'Once your order is dispatched, tracking details or delivery updates will be shared via your order confirmation email.',
      },
    ],
  },
  returns: {
    title: 'Returns & Exchanges',
    subtitle: 'Simple assistance when something isn’t right.',
    sections: [
      {
        heading: 'Return Eligibility',
        body: 'Returned items must be unused, unworn, and in their original packaging with all tags intact.',
      },
      {
        heading: 'Requesting Support',
        body: 'Please contact us before sending any item back so our team can review your request and share the return instructions.',
      },
    ],
  },
  payment: {
    title: 'Payment Methods',
    subtitle: 'We aim to provide a convenient checkout experience.',
    sections: [
      {
        heading: 'Supported Options',
        body: 'Available payment methods will be displayed at checkout.',
      },
      {
        heading: 'Order Verification',
        body: 'Payments are processed through Shopify Checkout and available payment providers.\n\nPlease review your order details before completing your purchase.',
      },
    ],
  },
  warranty: {
    title: 'Contact Us',
    subtitle: 'Have a question or need help with an order? We’re here to assist you.',
    sections: [
      {
        heading: 'Client Support',
        body: 'For any inquiries regarding products, orders, shipping, or returns, please get in touch with us and we will do our best to respond as soon as possible.',
      },
      {
        heading: 'Contact Us',
        body: 'Email: azveria9@gmail.com\n\nPlease include your order number when contacting us about an existing purchase.\n\nWe look forward to assisting you.\n\nAZVERIA Client Care',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'At AZVERIA, your privacy matters to us.',
    sections: [
      {
        heading: 'Information We Collect & Use',
        body: 'Any personal information shared through this website—such as your name, email address, shipping address, or order details—is used solely to process your orders, respond to inquiries, and improve your shopping experience.\n\nWe do not sell, rent, or trade your personal information to third parties. Reasonable steps are taken to protect your data and keep it secure.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'By using the AZVERIA website, you agree to our terms and conditions.',
    sections: [
      {
        heading: 'Orders & Store Policies',
        body: 'Product details, prices, and availability may change from time to time. Orders are subject to availability and confirmation.\n\nAll purchases are subject to our shipping, returns, and refund policies.\n\nFor any questions, please contact AZVERIA Customer Support.',
      },
    ],
  },
};
