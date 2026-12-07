/*
 * SADQA product data for the homepage preview.
 * Names, prices, sizes and descriptions come from sadqa.in (checked 7 Dec 2026).
 * Names are trimmed of their marketing subtitles; the full titles are kept in `sourceTitle`.
 * In WordPress/WooCommerce this array becomes the product loop (wc_get_products).
 */
window.SADQA_PRODUCTS = [
  {
    id: 'nazar-ivory',
    name: 'Nazar Ivory Hamsa Kurti Set',
    sourceTitle: 'NAZAR - Ivory Hamsa Embroidered Kurti Set with Matching Pants',
    collection: 'Nazar Collection',
    category: 'Kurta Sets',
    price: 3400, mrp: 5900,
    images: ['p-nazar-ivory-1', 'p-nazar-ivory-2', 'p-nazar-ivory-3'],
    alt: 'Ivory kurti with blue hamsa embroidery and matching pants, worn in the SADQA studio',
    description: 'Blue hamsa motifs embroidered on an ivory base, with delicate neckline detailing and finished cuffs. Paired with matching ivory pants.',
    details: ['Blue hamsa embroidery', 'Kurti with matching pants', 'Customisation available'],
  },
  {
    id: 'golden-hour',
    name: 'The Golden Hour Draped Set',
    sourceTitle: 'The Golden Hour – Draped Glamour Se',
    collection: 'Occasion Wear',
    category: 'Drapes & Dresses',
    price: 7500, mrp: 15000,
    images: ['p-golden-1', 'p-golden-2', 'p-golden-3'],
    alt: 'Champagne-gold draped skirt and embellished halter-neck blouse, on a carpeted staircase',
    description: 'A champagne-gold draped skirt with a side slit, an embellished halter-neck blouse and a choker-style neckline detail.',
    details: ['Colour: champagne gold', 'Embellished halter-neck blouse', 'Party and evening wear'],
  },
  {
    id: 'mehr',
    name: 'Mehr Kaftan',
    sourceTitle: 'Mehr – The Art of Effortless Elegance',
    collection: 'Kaftans',
    category: 'Kaftans',
    price: 3400, mrp: 5600,
    images: ['p-mehr-1', 'p-mehr-2'],
    alt: 'Fuchsia pink kaftan with an embroidered V-neckline, seated in a carved wooden chair',
    description: 'A fuchsia pink kaftan with embroidery along the V-neckline, cuffs and hem.',
    details: ['Fuchsia pink', 'Embroidered neckline, cuffs and hem', 'Customisation available'],
  },
  {
    id: 'midnight-edit',
    name: 'The Midnight Edit Jacket & Farshi Set',
    sourceTitle: 'The Midnight Edit – Black Jacket & Farshi Salwar Set',
    collection: 'Occasion Wear',
    category: 'Kurta Sets',
    price: 2999, mrp: null,
    images: ['p-midnight-1', 'p-midnight-2', 'p-midnight-3'],
    alt: 'All-black net jacket and farshi salwar, beside an arched mirror in the SADQA studio',
    description: 'A premium net jacket with delicate handwork and lining, paired with a flowing farshi salwar in Japanese fabric.',
    details: ['Lined net jacket with handwork', 'Farshi salwar in Japanese fabric', 'All black'],
  },
  {
    id: 'nazar-rust',
    name: 'Nazar Rust Orange Khadi Kurti Set',
    sourceTitle: 'NAZAR - Rust Orange Khadi Evil Eye Kurti with Pant Set',
    collection: 'Nazar Collection',
    category: 'Kurta Sets',
    price: 3400, mrp: 5900,
    images: ['p-nazar-rust-1', 'p-nazar-rust-2'],
    alt: 'Rust orange khadi kurti with evil-eye embroidery in triangles',
    description: 'Rust orange khadi with evil eye amulet-inspired embroidery, paired with matching pants.',
    details: ['Khadi', 'Evil eye embroidery', 'Kurti with matching pants'],
  },
  {
    id: 'beige-khadi',
    name: 'Beige Cotton Khadi Co-ord Set',
    sourceTitle: 'Beige Cotton Khadi Co-ord Set – Effortless Luxury',
    collection: 'Co-ord Sets',
    category: 'Co-ord Sets',
    price: 3500, mrp: 6500,
    images: ['p-beige-1', 'p-beige-3', 'p-beige-2'],
    alt: 'Beige cotton khadi strap top and wide-leg trousers',
    description: 'A strap top and wide-leg trousers in cotton khadi, with a natural texture that dresses up or down.',
    details: ['Cotton khadi', 'Strap top and wide-leg trousers', 'Customisation available'],
  },
  {
    id: 'black-cape',
    name: 'Celebrity-Inspired Black Co-ord Set',
    sourceTitle: 'The Celebrity-Inspired Black Co-ord Set – Statement Elegance',
    collection: 'Co-ord Sets',
    category: 'Co-ord Sets',
    price: 3600, mrp: 5800,
    images: ['p-coord-black-1', 'p-coord-black-2'],
    alt: 'Black co-ord set with a sheer cape overlay and wide-leg trousers',
    description: 'A sleek black outfit with a sheer, flowing cape overlay and wide-leg trousers.',
    details: ['Sheer cape overlay', 'Wide-leg trousers', 'Evening wear'],
  },
  {
    id: 'nazar-espresso',
    name: 'Nazar Espresso Brown Kurti Set',
    sourceTitle: 'NAZAR - Deep Espresso Brown Kurti Set with Pants',
    collection: 'Nazar Collection',
    category: 'Kurta Sets',
    price: 2500, mrp: 4500,
    images: ['p-nazar-espresso-1', 'p-nazar-espresso-2'],
    alt: 'Deep espresso brown kurti with blue, white and gold evil-eye handwork',
    description: 'A deep espresso brown kurti with evil eye motifs in blue, white and golden handwork, paired with matching pants.',
    details: ['Evil eye handwork', 'Kurti with matching pants', 'Customisation available'],
  },
  {
    id: 'nineties',
    name: 'Back to the 90s Georgette Dress',
    sourceTitle: 'Back to the 90s – Rust Orange Georgette Dress',
    collection: 'Occasion Wear',
    category: 'Drapes & Dresses',
    price: 2999, mrp: null,
    images: ['p-nineties-1', 'p-nineties-2'],
    alt: 'Rust orange one-shoulder georgette dress with chain detailing',
    description: 'A one-shoulder rust orange dress with dramatic draping, handworked chain detailing and a sheer overlay. Georgette upper with a Lycra inner.',
    details: ['Georgette upper, Lycra inner', 'Handworked chain detailing', 'One-shoulder drape'],
  },
];

/* The order of "The SADQA Edit" grid (8 pieces, so rows stay full at 2 and 4 columns). */
window.SADQA_EDIT = ['nazar-ivory', 'golden-hour', 'mehr', 'midnight-edit', 'nazar-rust', 'beige-khadi', 'black-cape', 'nazar-espresso'];

/* Sizes and the size chart (inches) as published on sadqa.in product pages. */
window.SADQA_SIZES = [
  { size: 'XS', bust: 32, waist: 26, hip: 34, shoulder: 13.5 },
  { size: 'S', bust: 34, waist: 28, hip: 36, shoulder: 14 },
  { size: 'M', bust: 36, waist: 30, hip: 38, shoulder: 14.5 },
  { size: 'L', bust: 38, waist: 32, hip: 40, shoulder: 15 },
  { size: 'XL', bust: 40, waist: 34, hip: 42, shoulder: 15.5 },
  { size: 'XXL', bust: 42, waist: 36, hip: 44, shoulder: 16 },
];

window.SADQA_CONTACT = {
  whatsapp: '918826463093',
  phoneDisplay: '+91 88264 63093',
  instagram: 'https://www.instagram.com/sadqa.official/',
};
