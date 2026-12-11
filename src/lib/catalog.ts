import type { Product, DiscountCode, StoreSettings, SalesRecord } from "./types";

const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;

export const HERO_IMAGE = img("photo-1490481651871-ab68de25d43d", 2000);
export const WOMEN_IMAGE = img("photo-1483985988355-763728e1935b", 1600);
export const MEN_IMAGE = img("photo-1507003211169-0a1dd7228f2d", 1600);
export const DETAILS_IMAGE = img("photo-1445205170230-053b83016050", 1600);
export const LOOKBOOK_BG = img("photo-1469334031218-e382a71b716b", 2000);

export const SEED_PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Scarlet Silk Slip Dress",
    tagline: "Liquid light, poured over you",
    description:
      "Cut on the bias from sandwashed mulberry silk, this slip dress moves like water and catches light with every step. Adjustable straps, a cowl neckline and a hem that floats just below the knee — made for evenings that turn into stories.",
    category: "Women",
    price: 8999,
    compareAtPrice: 12999,
    image: img("photo-1595777457583-95e059d581b8"),
    gallery: [
      img("photo-1595777457583-95e059d581b8"),
      img("photo-1572804013309-59a88b7e92f1"),
      img("photo-1515372039744-b8f02a3ae446"),
    ],
    colors: ["Burgundy", "Champagne", "Noir"],
    sizes: ["XS", "S", "M", "L", "XL"],
    stock: 14,
    rating: 4.9,
    reviews: 312,
    featured: true,
    bestseller: true,
    fabric: "100% Mulberry silk, sandwashed",
    care: "Dry clean only. Store flat, away from direct light.",
    createdAt: "2025-01-12T10:00:00.000Z",
  },
  {
    id: "p2",
    name: "Ivory Sculpted Blazer",
    tagline: "Architecture you can wear",
    description:
      "A sharply sculpted blazer in double-faced Italian wool crepe. Hand-finished lapels, a nipped waist and gold-tone buttons — the piece that turns any outfit into a statement of intent.",
    category: "Women",
    price: 12499,
    compareAtPrice: 16999,
    image: img("photo-1591369822096-ffd140ec948f"),
    gallery: [
      img("photo-1591369822096-ffd140ec948f"),
      img("photo-1509631179647-0177331693ae"),
      img("photo-1496747611176-843222e1e57c"),
    ],
    colors: ["Ivory", "Camel", "Noir"],
    sizes: ["XS", "S", "M", "L"],
    stock: 9,
    rating: 4.8,
    reviews: 198,
    featured: true,
    fabric: "Italian wool crepe, viscose lining",
    care: "Dry clean only.",
    createdAt: "2025-01-18T10:00:00.000Z",
  },
  {
    id: "p3",
    name: "Burgundy Pleated Midi Skirt",
    tagline: "Twirl, but make it couture",
    description:
      "Knife pleats pressed to perfection in a fluid crepe that sways with you. High-rise waist, concealed zip, and a midi length that works from boardroom to ballroom.",
    category: "Women",
    price: 5499,
    compareAtPrice: 7999,
    image: img("photo-1583496661160-fb5886a13d44"),
    gallery: [
      img("photo-1583496661160-fb5886a13d44"),
      img("photo-1487222477894-8943e31ef7b2"),
      img("photo-1490481651871-ab68de25d43d"),
    ],
    colors: ["Burgundy", "Emerald", "Noir"],
    sizes: ["XS", "S", "M", "L", "XL"],
    stock: 22,
    rating: 4.7,
    reviews: 421,
    featured: false,
    bestseller: true,
    fabric: "Recycled crepe, matte finish",
    care: "Machine wash cold, gentle cycle.",
    createdAt: "2025-02-02T10:00:00.000Z",
  },
  {
    id: "p4",
    name: "Cashmere Wrap Coat",
    tagline: "A hug, tailored",
    description:
      "Double-faced cashmere-blend wrap coat with hand-rolled edges and a self belt. Generous lapels, dropped shoulders, and warmth that feels like being held — our most gifted piece, three years running.",
    category: "Women",
    price: 18999,
    compareAtPrice: 24999,
    image: img("photo-1539109136881-3be0616acf4b"),
    gallery: [
      img("photo-1539109136881-3be0616acf4b"),
      img("photo-1544022613-e87ca75a784a"),
      img("photo-1529139574466-a303027c1d8b"),
    ],
    colors: ["Camel", "Ivory", "Charcoal"],
    sizes: ["S", "M", "L"],
    stock: 6,
    rating: 5.0,
    reviews: 167,
    featured: true,
    isNew: true,
    fabric: "70% cashmere, 30% virgin wool",
    care: "Specialist dry clean. Rest 48h between wears.",
    createdAt: "2025-02-20T10:00:00.000Z",
  },
  {
    id: "p5",
    name: "Heritage Leather Tote",
    tagline: "Carries everything, says more",
    description:
      "Full-grain vegetable-tanned leather that ages beautifully, suede-lined interior, and hand-stitched handles. Fits a 14-inch laptop, a novel, and your entire life — elegantly.",
    category: "Accessories",
    price: 14999,
    compareAtPrice: 19999,
    image: img("photo-1584917865442-de89df76afd3"),
    gallery: [
      img("photo-1584917865442-de89df76afd3"),
      img("photo-1548036328-c9fa89d128fa"),
      img("photo-1591561954557-26941169b49e"),
    ],
    colors: ["Tan", "Burgundy", "Noir"],
    sizes: ["One Size"],
    stock: 11,
    rating: 4.9,
    reviews: 289,
    featured: true,
    bestseller: true,
    fabric: "Full-grain vegetable-tanned leather",
    care: "Condition every 3 months. Keep dry.",
    createdAt: "2025-01-25T10:00:00.000Z",
  },
  {
    id: "p6",
    name: "Gold Vermeil Hoop Earrings",
    tagline: "Small circles, endless compliments",
    description:
      "Hand-polished 18k gold vermeil hoops with a satisfying weight and a mirror shine. Nickel-free, tarnish-resistant, and made to be lived in — shower, swim, repeat.",
    category: "Accessories",
    price: 3499,
    compareAtPrice: 4999,
    image: img("photo-1573408301185-9146fe634ad0"),
    gallery: [
      img("photo-1573408301185-9146fe634ad0"),
      img("photo-1611591437281-460bfbe1220a"),
      img("photo-1515562141207-7a88fb7ce338"),
    ],
    colors: ["Gold", "Rose Gold"],
    sizes: ["One Size"],
    stock: 48,
    rating: 4.8,
    reviews: 634,
    featured: false,
    fabric: "18k gold vermeil over recycled silver",
    care: "Wipe with soft cloth after wear.",
    createdAt: "2025-02-08T10:00:00.000Z",
  },
  {
    id: "p7",
    name: "Burgundy Tailored Suit",
    tagline: "Power, perfectly pressed",
    description:
      "A two-piece suit in deep burgundy Italian wool with a soft shoulder, hand-padded lapels and tapered trousers. Half-canvassed construction for a drape that looks expensive because it is.",
    category: "Men",
    price: 21999,
    compareAtPrice: 28999,
    image: img("photo-1507679799987-c73779587ccf"),
    gallery: [
      img("photo-1507679799987-c73779587ccf"),
      img("photo-1594938298603-c8148c4dae35"),
      img("photo-1552374196-c4e7ffc6e126"),
    ],
    colors: ["Burgundy", "Navy", "Charcoal"],
    sizes: ["46", "48", "50", "52", "54"],
    stock: 7,
    rating: 4.9,
    reviews: 143,
    featured: true,
    fabric: "Italian merino wool, half-canvas",
    care: "Dry clean only. Brush after wear.",
    createdAt: "2025-01-15T10:00:00.000Z",
  },
  {
    id: "p8",
    name: "Cream Cable-Knit Sweater",
    tagline: "Winter, but make it soft",
    description:
      "Chunky cable knit in extra-fine merino with a relaxed, slightly cropped fit. Ribbed cuffs and hem keep the shape; the cream tone goes with literally everything you own.",
    category: "Men",
    price: 6999,
    compareAtPrice: 9499,
    image: img("photo-1576871337622-98d48d1cf531"),
    gallery: [
      img("photo-1576871337622-98d48d1cf531"),
      img("photo-1611312449408-cece6aa67d8c"),
      img("photo-1620799140408-edc6dcb6d633"),
    ],
    colors: ["Cream", "Camel", "Olive"],
    sizes: ["S", "M", "L", "XL"],
    stock: 18,
    rating: 4.7,
    reviews: 256,
    featured: false,
    fabric: "100% extra-fine merino wool",
    care: "Hand wash cold. Dry flat.",
    createdAt: "2025-02-11T10:00:00.000Z",
  },
  {
    id: "p9",
    name: "Oxford Shirt — Ivory Stripe",
    tagline: "The forever shirt",
    description:
      "Crisp cotton Oxford with a button-down collar, single-needle stitching and mother-of-pearl buttons. Tuck it, layer it, live in it — the hardest-working shirt in your wardrobe.",
    category: "Men",
    price: 3999,
    compareAtPrice: 5499,
    image: img("photo-1596755094514-f87e34085b2c"),
    gallery: [
      img("photo-1596755094514-f87e34085b2c"),
      img("photo-1602810318383-e386cc2a3ccf"),
      img("photo-1620012253295-c15cc3e65df4"),
    ],
    colors: ["Ivory Stripe", "Sky", "White"],
    sizes: ["38", "40", "42", "44", "46"],
    stock: 31,
    rating: 4.6,
    reviews: 512,
    featured: false,
    bestseller: true,
    fabric: "Supima cotton Oxford",
    care: "Machine wash warm. Iron while damp.",
    createdAt: "2025-01-28T10:00:00.000Z",
  },
  {
    id: "p10",
    name: "Leather Chelsea Boots",
    tagline: "Walk in, own the room",
    description:
      "Goodyear-welted Chelsea boots in burnished calf leather with elastic side panels and a cushioned insole. Polished enough for tailoring, tough enough for everything else.",
    category: "Men",
    price: 11999,
    compareAtPrice: 15999,
    image: img("photo-1638247025967-b4e38f787b76"),
    gallery: [
      img("photo-1638247025967-b4e38f787b76"),
      img("photo-1520639888713-7851133b1ed0"),
      img("photo-1542291026-7eec264c27ff"),
    ],
    colors: ["Espresso", "Noir"],
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
    stock: 13,
    rating: 4.8,
    reviews: 187,
    featured: true,
    isNew: true,
    fabric: "Burnished calf leather, Goodyear welt",
    care: "Polish weekly. Cedar trees inside.",
    createdAt: "2025-03-01T10:00:00.000Z",
  },
  {
    id: "p11",
    name: "Silk Evening Gown — Noir",
    tagline: "Entrance: made",
    description:
      "Floor-sweeping silk charmeuse gown with a draped bodice and thigh-high slit. Fully lined, boned for structure, and cut to make every photograph look like a campaign.",
    category: "Women",
    price: 24999,
    compareAtPrice: 32999,
    image: img("photo-1509631179647-0177331693ae"),
    gallery: [
      img("photo-1509631179647-0177331693ae"),
      img("photo-1496747611176-843222e1e57c"),
      img("photo-1524504388940-b1c1722653e1"),
    ],
    colors: ["Noir", "Burgundy", "Emerald"],
    sizes: ["XS", "S", "M", "L"],
    stock: 4,
    rating: 5.0,
    reviews: 98,
    featured: true,
    fabric: "Silk charmeuse, fully lined",
    care: "Specialist dry clean only.",
    createdAt: "2025-03-05T10:00:00.000Z",
  },
  {
    id: "p12",
    name: "Aviator Sunglasses — Gold",
    tagline: "Instant main-character energy",
    description:
      "Hand-finished gold frames with polarized CR-39 lenses and 100% UV protection. Includes a leather case and microfiber cloth. Timeless, because some things just are.",
    category: "Accessories",
    price: 5999,
    compareAtPrice: 8499,
    image: img("photo-1572635196237-14b3f281503f"),
    gallery: [
      img("photo-1572635196237-14b3f281503f"),
      img("photo-1511499767150-a48a237f0083"),
      img("photo-1508296695146-257a814070b4"),
    ],
    colors: ["Gold", "Tortoise"],
    sizes: ["One Size"],
    stock: 26,
    rating: 4.7,
    reviews: 341,
    featured: false,
    fabric: "Gold-tone metal, polarized lenses",
    care: "Clean with microfiber only.",
    createdAt: "2025-02-15T10:00:00.000Z",
  },
];

export const SEED_DISCOUNTS: DiscountCode[] = [
  { code: "WELCOME10", percent: 10, active: true, description: "10% off your first order" },
  { code: "FASHION20", percent: 20, active: true, description: "20% off sitewide — weekend special" },
  { code: "VIP15", percent: 15, active: true, description: "15% off for loyal customers" },
];

export const SEED_SETTINGS: StoreSettings = {
  storeName: "A Fashion Project",
  announcement: "Complimentary shipping on orders over ₹4,999 · Use code WELCOME10 for 10% off",
  freeShippingAbove: 4999,
  shippingFee: 199,
  codEnabled: true,
  upiEnabled: true,
  cardEnabled: true,
  upiId: "afashionproject@okhdfcbank",
};

function seededSales(): SalesRecord[] {
  const records: SalesRecord[] = [];
  const today = new Date();
  // ~180 days of history with weekly seasonality + gentle growth
  for (let i = 179; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dow = d.getDay();
    const weekendBoost = dow === 0 || dow === 6 ? 1.55 : dow === 5 ? 1.25 : 1;
    const growth = 1 + (179 - i) / 179 * 0.9;
    const noise = 0.72 + ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 0.55;
    const orders = Math.max(1, Math.round((6 + (179 - i) / 18) * weekendBoost * noise));
    const avgBasket = 6800 + ((i * 37) % 2400);
    const revenue = Math.round(orders * avgBasket * (0.9 + noise * 0.2));
    records.push({
      date: d.toISOString().slice(0, 10),
      revenue,
      orders,
      units: Math.round(orders * (1.4 + noise * 0.5)),
    });
  }
  return records;
}

export const SEED_SALES: SalesRecord[] = seededSales();
