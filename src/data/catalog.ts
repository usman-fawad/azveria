import type { Product, ProductLookItem } from '../types/store';

const DEFAULT_PRODUCT_MATERIALS =
  'Each piece is selected with attention to its design, details, and overall appearance. Explore the collection of jewellery featuring a variety of styles to complement your personal taste.';
const DEFAULT_PRODUCT_DIMENSIONS =
  'Every design has its own size and shape. Please refer to the product details for specific measurements and sizing information before placing your order.';
const DEFAULT_PRODUCT_CARE =
  'To keep your jewellery looking its best, handle each piece with care. Store separately in a dry place and avoid direct contact with perfumes, lotions, and harsh chemicals.';

export const PRODUCTS: Product[] = [
  {
    id: 'azv-tulip-bracelet',
    slug: 'tulip-gemstone-vine-bracelet',
    shopifyVariantId: 'gid://shopify/ProductVariant/51755669094497',
    name: 'Tulip Bracelet',
    category: 'Bracelet',
    price: 850,
    originalPrice: 1417,
    discountPercent: 40,
    rating: 4.9,
    reviewCount: 142,
    image: '/images/products/tulip-bracelet-pink.webp',
    gallery: [
      '/images/products/tulip-bracelet-pink.webp',
      '/images/products/tulip-bracelet-ruby.webp',
      '/images/products/tulip-bracelet-multicolor.webp',
      '/images/products/tulip-bracelet-white.webp',
    ],
    video: '/videos/tulip-bracelet-look-2.mp4',
    lookVideos: ['/videos/tulip-bracelet-look-1.mp4', '/videos/tulip-bracelet-look-2.mp4'],
    availableColors: [
      {
        name: 'Pink',
        hex: '#F39BB4',
        image: '/images/products/tulip-bracelet-pink.webp',
      },
      {
        name: 'Red',
        hex: '#C61A1A',
        image: '/images/products/tulip-bracelet-ruby.webp',
      },
      {
        name: 'Multicolor',
        hex: 'linear-gradient(135deg, #AE76B6 0%, #F39BB4 55%, #F5F5F5 100%)',
        image: '/images/products/tulip-bracelet-multicolor.webp',
      },
      {
        name: 'White',
        hex: '#EFEFEF',
        image: '/images/products/tulip-bracelet-white.webp',
      },
    ],
    badge: 'Trending + Best Seller',
    inStock: true,
    stockNotice: 'Trending + Best Seller',
    isBestseller: true,
    isCelineCollection: true,
    shortDescription:
      'Premium golden-base vine bracelet with faceted oval and marquise tulip gemstones.',
    description:
      'Inspired by blossoming botanical silhouettes, the Tulip Bracelet weaves luminous oval-cut and marquise leaf gemstones along a sculptural golden vine. Engineered for everyday luxury with a sleek hidden box clasp.',
    materials: DEFAULT_PRODUCT_MATERIALS,
    dimensions: DEFAULT_PRODUCT_DIMENSIONS,
    careInstructions: DEFAULT_PRODUCT_CARE,
    availableFinishes: ['18K Gold Vermeil'],
    availableSizes: ['Standard (17.5 cm)', 'Petite (16 cm)'],
  },
  {
    id: 'azv-magnetic-clover-necklace',
    slug: 'magnetic-clover-heart-necklace',
    shopifyVariantId: 'gid://shopify/ProductVariant/441001002',
    name: 'Magnetic Clover Heart Necklace',
    category: 'Necklace',
    price: 620,
    originalPrice: 1033,
    discountPercent: 40,
    rating: 5.0,
    reviewCount: 164,
    image: '/images/products/magnetic-clover-necklace-studio.webp?v=2',
    gallery: [
      '/images/products/magnetic-clover-necklace-studio.webp?v=2',
      '/images/products/magnetic-clover-necklace-closed.webp',
      '/images/products/magnetic-clover-necklace-open.webp',
    ],
    badge: 'TRENDING ★',
    inStock: false,
    isBestseller: true,
    isCelineCollection: true,
    shortDescription:
      'Convertible two-way golden necklace that transforms from four linked open hearts into a four-leaf clover pendant.',
    description:
      'Thoughtfully designed with hidden magnetic clasps, this two-way necklace effortlessly folds into a radiant four-leaf clover pendant or opens into four delicate linked hearts along a fine golden chain.',
    materials: DEFAULT_PRODUCT_MATERIALS,
    dimensions: DEFAULT_PRODUCT_DIMENSIONS,
    careInstructions: DEFAULT_PRODUCT_CARE,
    availableFinishes: ['18K Gold Vermeil'],
    availableSizes: ['40 cm + 5 cm ext.', '45 cm + 5 cm ext.'],
  },
  {
    id: 'azv-pearl-linear-drops',
    slug: 'pearl-linear-drop-earrings',
    shopifyVariantId: 'gid://shopify/ProductVariant/51770063454305',
    name: 'Pearl Linear Drop Earrings',
    category: 'Earrings',
    price: 390,
    originalPrice: 650,
    discountPercent: 40,
    rating: 4.9,
    reviewCount: 118,
    image: '/images/products/pearl-linear-drops-studio.webp',
    gallery: [
      '/images/products/pearl-linear-drops-studio.webp',
      '/images/products/pearl-linear-drops-1.webp',
      '/images/products/pearl-linear-drops-2.webp',
    ],
    badge: 'BEST SELLER',
    inStock: true,
    stockNotice: 'Almost few items left',
    isBestseller: true,
    isCelineCollection: true,
    shortDescription:
      'Graceful golden threader-style chain drops linking a petite stud pearl to a luminous statement pearl orb.',
    description:
      'Blending timeless pearl luminosity with sleek modern movement, the Pearl Linear Drop Earrings drape delicately beneath a petite pearl post for effortless day-to-evening elegance.',
    materials: DEFAULT_PRODUCT_MATERIALS,
    dimensions: DEFAULT_PRODUCT_DIMENSIONS,
    careInstructions: DEFAULT_PRODUCT_CARE,
    availableFinishes: ['18K Gold Vermeil'],
    availableSizes: ['One Size'],
  },
  {
    id: 'azv-bow-pearl-earrings',
    slug: 'crystal-bow-pearl-drop-earrings',
    shopifyVariantId: 'gid://shopify/ProductVariant/441001005',
    name: 'Crystal Bow Pearl Drop Earrings',
    category: 'Earrings',
    price: 400,
    originalPrice: 667,
    discountPercent: 40,
    rating: 4.8,
    reviewCount: 86,
    image: '/images/products/bow-pearl-earrings-studio.webp',
    gallery: [
      '/images/products/bow-pearl-earrings-studio.webp',
      '/images/products/bow-pearl-earrings.webp',
    ],
    badge: 'JUST LAUNCHED',
    inStock: false,
    isBestseller: false,
    isCelineCollection: true,
    shortDescription:
      'Micro-pavé crystal ribbon bow studs finished with a glowing cream pearl drop.',
    description:
      'Feminine and timeless, our Crystal Bow Pearl Drop Earrings pair a finely set sparkling ribbon motif with a lustrous pearl below—crafted to catch soft candlelight and sunlight alike.',
    materials: DEFAULT_PRODUCT_MATERIALS,
    dimensions: DEFAULT_PRODUCT_DIMENSIONS,
    careInstructions: DEFAULT_PRODUCT_CARE,
    availableFinishes: ['18K Gold Vermeil'],
    availableSizes: ['One Size'],
  },
  {
    id: 'azv-gold-heart-necklace',
    slug: 'sculpted-gold-heart-necklace',
    shopifyVariantId: 'gid://shopify/ProductVariant/51770063290465',
    name: 'Sculpted Gold Heart Necklace',
    category: 'Necklace',
    price: 635,
    originalPrice: 1058,
    discountPercent: 40,
    rating: 4.9,
    reviewCount: 131,
    image: '/images/products/gold-heart-necklace-studio.webp',
    gallery: [
      '/images/products/gold-heart-necklace-studio.webp',
      '/images/products/gold-heart-necklace.webp',
    ],
    badge: 'BEST SELLER',
    inStock: true,
    isBestseller: true,
    isCelineCollection: true,
    shortDescription:
      'Mirror-polished solid puff heart charm suspended along a delicate golden box chain.',
    description:
      'An everyday romantic essential, the Sculpted Gold Heart Necklace pairs a smooth, bevelled golden heart pendant with a slinky light-catching chain designed for solo wear or effortless layering.',
    materials: DEFAULT_PRODUCT_MATERIALS,
    dimensions: DEFAULT_PRODUCT_DIMENSIONS,
    careInstructions: DEFAULT_PRODUCT_CARE,
    availableFinishes: ['18K Gold Vermeil'],
    availableSizes: ['40 cm + 5 cm ext.', '45 cm + 5 cm ext.'],
  },
  {
    id: 'azv-cushion-halo-earrings',
    slug: 'cushion-halo-crystal-drop-earrings',
    shopifyVariantId: 'gid://shopify/ProductVariant/441001008',
    name: 'Cushion Halo Crystal Drop Earrings',
    category: 'Earrings',
    price: 370,
    originalPrice: 617,
    discountPercent: 40,
    rating: 4.9,
    reviewCount: 112,
    image: '/images/products/cushion-halo-earrings-studio.webp',
    badge: 'BEST SELLER',
    inStock: false,
    isBestseller: false,
    isCelineCollection: true,
    shortDescription:
      'Double-halo cushion-cut zirconia drops suspended from pavé-set golden huggie hoops.',
    description:
      'Designed for luminous sparkle from every angle, our Cushion Halo Crystal Drop Earrings feature a brilliant round-cut centre stone framed by two glittering crystal halos on comfortable hinged golden huggies.',
    materials: DEFAULT_PRODUCT_MATERIALS,
    dimensions: DEFAULT_PRODUCT_DIMENSIONS,
    careInstructions: DEFAULT_PRODUCT_CARE,
    availableFinishes: ['18K Gold Vermeil'],
    availableSizes: ['One Size'],
  },
  {
    id: 'azv-bevelled-band-ring',
    slug: 'bevelled-brushed-band-ring',
    shopifyVariantId: 'gid://shopify/ProductVariant/441001009',
    name: 'Bevelled Brushed Band Ring',
    category: 'Rings',
    price: 260,
    originalPrice: 433,
    discountPercent: 40,
    rating: 4.9,
    reviewCount: 98,
    image: '/images/products/bevelled-band-ring-studio.webp',
    availableColors: [
      {
        name: 'Gold',
        hex: '#D4AF37',
        image: '/images/products/bevelled-band-ring-studio.webp',
      },
      {
        name: 'Silver',
        hex: '#C4C7CC',
        image: '/images/products/bevelled-band-ring-studio.webp',
      },
      {
        name: 'Black',
        hex: '#222222',
        image: '/images/products/bevelled-band-ring-studio.webp',
      },
    ],
    badge: 'JUST LAUNCHED',
    inStock: false,
    isBestseller: false,
    isCelineCollection: true,
    shortDescription:
      'Architectural satin-brushed band ring with mirror-bevelled edges in three timeless tones.',
    description:
      'Smoothly contoured for effortless everyday comfort, the Bevelled Brushed Band Ring pairs a soft satin-matte centre band with crisp polished edges across Gold, Silver, and Noir Black finishes.',
    materials: DEFAULT_PRODUCT_MATERIALS,
    dimensions: DEFAULT_PRODUCT_DIMENSIONS,
    careInstructions: DEFAULT_PRODUCT_CARE,
    availableFinishes: ['18K Gold Vermeil'],
    availableSizes: ['Size 6', 'Size 7', 'Size 8', 'Size 9'],
  },
  {
    id: 'azv-knot-pearl-earrings',
    slug: 'sculpted-knot-pearl-earrings',
    shopifyVariantId: 'gid://shopify/ProductVariant/441001004',
    name: 'Sculpted Knot Pearl Earrings',
    category: 'Earrings',
    price: 370,
    originalPrice: 617,
    discountPercent: 40,
    rating: 4.9,
    reviewCount: 94,
    image: '/images/products/knot-pearl-earrings.webp',
    badge: 'BEST SELLER',
    inStock: false,
    isBestseller: false,
    isCelineCollection: true,
    shortDescription:
      'Artisanal tied golden love-knot studs suspending lustrous spherical pearl drops.',
    description:
      'Clean architectural curves meet classic pearl radiance in the Sculpted Knot Pearl Earrings. Finished with warm golden loops knotted smoothly above a radiant drop pearl.',
    materials: DEFAULT_PRODUCT_MATERIALS,
    dimensions: DEFAULT_PRODUCT_DIMENSIONS,
    careInstructions: DEFAULT_PRODUCT_CARE,
    availableFinishes: ['18K Gold Vermeil'],
    availableSizes: ['One Size'],
  },
];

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
    alt: 'Crystal pavé gold ribbon bow stud with pearl drop earring',
  },
  {
    id: 'look-8',
    image: '/images/looks/look-8.webp',
    alt: 'Elegant long pearl drop earring styled effortlessly with neutral silk wrap',
  },
];

export interface SupportTopicContent {
  title: string;
  subtitle: string;
  sections: Array<{ heading: string; body: string }>;
}

export const SUPPORT_TOPICS: Record<string, SupportTopicContent> = {
  returns: {
    title: 'Returns & Refunds',
    subtitle: 'Your satisfaction matters to us.',
    sections: [
      {
        heading: 'Returns & Refunds',
        body: 'If you experience an issue with your order or receive an incorrect or damaged item, please contact our support team.',
      },
      {
        heading: 'Return Requests',
        body: 'Please contact us with your order details and a description of the issue so our team can guide you through the next steps.',
      },
      {
        heading: 'Refunds',
        body: 'Approved refunds will be processed according to the applicable return policy.',
      },
    ],
  },
  payment: {
    title: 'Accepted Payment Methods',
    subtitle: 'We aim to provide a convenient checkout experience.',
    sections: [
      {
        heading: 'Accepted Payment Methods',
        body: 'Available payment methods will be displayed at checkout.',
      },
      {
        heading: 'Payment Security',
        body: 'Payments are processed through the available payment providers and checkout system.\n\nPlease review your order details before completing your purchase.',
      },
    ],
  },
  contact: {
    title: 'Contact Support',
    subtitle: 'Need assistance with your order or have a question about our collection?',
    sections: [
      {
        heading: 'Client Concierge',
        body: 'Our customer support team is here to help with product enquiries, order updates, shipping questions, and returns.',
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
        heading: 'Privacy Policy',
        body: 'We collect necessary personal information to process orders, arrange deliveries, and improve your shopping experience.\n\nYour information is handled responsibly and shared only when necessary to provide our services.\n\nFor privacy-related questions, please contact our support team.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    subtitle: 'By using the AZVERIA website, you agree to our terms and conditions.',
    sections: [
      {
        heading: 'Terms of Service',
        body: 'Product details, prices, and availability may change from time to time. Orders are subject to availability and confirmation.\n\nAll purchases are subject to our shipping, returns, and refund policies.\n\nFor any questions, please contact AZVERIA Customer Support.',
      },
    ],
  },
};
