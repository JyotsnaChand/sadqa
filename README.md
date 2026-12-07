# SADQA homepage concept

A design preview of a new homepage for sadqa.in, built for client review.
Plain HTML, CSS, Bootstrap 5.3 and JavaScript. No backend and no build step.
Content checked against sadqa.in and Instagram @sadqa.official on 7 Dec 2026.

**Version 2 (8 Dec 2026):** new fonts and palette (the flat maroon is gone), a livelier hero with
gold shine and slow motion, a wishlist page, a WhatsApp button that stays on screen, arrows on the
phone carousels, a gold Follow Us on Instagram button in the footer, and no newsletter.

## Open it

- **Quickest:** double-click `index.html` (the wishlist page is `wishlist.html`). Chrome, Edge, Safari and Firefox all work.
  An internet connection is needed for Google Fonts and Bootstrap (both load from a CDN).
- **With the local server** (only needed to rebuild images): from this folder run
  `node tools/serve.js . 5180`, then open http://localhost:5180/index.html.
  The server only answers on this computer and cannot read or write outside this folder.

## Files

| File | What it holds |
|---|---|
| `index.html` | The homepage. Sections in order: A announcement bar, B header, C hero (with the collection ribbon), D Shop by Collection, E The SADQA Edit, F story, G Look Closer, H Nazar campaign, I Client Diaries, J Instagram, L footer. K, the newsletter, was removed in version 2. The phone menu and search panels sit just after the header; the quick view, size guide, bag and WhatsApp button sit after the footer. |
| `wishlist.html` | The wishlist page: the saved pieces, a WhatsApp message that lists them, and You May Also Love. Same header and footer as the homepage. Marked `noindex`. |
| `css/style.css` | Brand tokens at the top (`:root`), then one block per section, labelled A to L to match the HTML, then the shared blocks: shine and reveals, WhatsApp button, wishlist page, phone carousel arrows, phone centring and reduced motion. |
| `js/products.js` | Product data from sadqa.in: names, prices, sale prices, sizes, size chart, descriptions, contact numbers. |
| `js/main.js` | Interactions: mega menu, search, product cards, quick view (with picture arrows on phones), bag, wishlist and the wishlist page, craft tabs, testimonials, carousel arrows, and the motion: sparkles, scroll reveals, parallax and the WhatsApp label. |
| `assets/img/` | Optimised WebP images, each in two widths for `srcset`. Logos in gold, dark and ivory. |
| `assets/img/source/` | The original downloads. Not needed on a live site. |
| `assets/video/` | `red-kaftan-video.mp4` (hero) and `nazar-rust-orange-under-2mb.mp4` (Look Closer) are used. The other five are unused originals. |
| `tools/build-assets.html` | Rebuilds every WebP from the originals (crops and sizes are listed at the top). Open it through the local server. |
| `tools/serve.js` | The local preview server. |

## What is real and what is a placeholder

**Real**, taken from the client's own site and Instagram:

- Product names, prices, sale prices, sizes, the size chart and the descriptions. Long marketing titles are shortened for the cards; the full titles are kept in `js/products.js` as `sourceTitle`.
- Every photo and video.
- The meaning of the name ("a source of blessings and protection"), the Nazar collection's evil eye and hamsa, made to measure, celebrity dressing, the Delhi studio address, phone and WhatsApp, opening hours, free shipping across India, shipping worldwide and cash on delivery.
- The Instagram tiles link to the real posts and reels.

**Placeholder:**

- The three Client Diaries reviews. They are labelled "Placeholder Review" on the page. Replace them with verified reviews, used with the clients' permission.
- Links to pages not designed yet (account, jewellery, shop all, Our Story, shipping, returns, FAQs, policies, wholesale, press, checkout). Clicking them shows a short "comes in the next design round" note.
- The bag and wishlist are saved in the browser for the demo. No order is placed.

**Left out on purpose:**

- The contact email shown on sadqa.in (info@rklifecare.com). It looks like another company's address.
- "Support 24/7". It contradicts the published hours (Monday to Saturday, 9:30 am to 6:30 pm).
- The Back to the 90s dress is in the Collections menu and in Look Closer, but not in the 8-card grid, because its photos are weaker than the others.

## Design choices

- **Palette** from the logo, the zari work and the studio photographs: kohl `#211611`, walnut `#4B2F20`, zari gold `#C9A66A` with foil gradients from champagne `#F6E3B0` to deep gold `#8E6C3A`, khadi ivory `#F2EADB`, ivory `#FAF5EC`, sand `#E7DAC3`, and lapis `#14224A` for the Nazar campaign. The flat kattha maroon of version 1 is gone. Rust `#9A4A1C` is kept for form errors only, and Nazar blue `#2F5FC4` (from the hamsa embroidery) for keyboard focus on light backgrounds.
- **Type:** Kalnia for headings (a high-contrast display face with calligraphic, flared strokes), Jost for body text, Rozha One for the word सदक़ा.
- **Motif:** the pointed Mughal arch, taken from the arched mirror and carved screens in the studio, frames the hero, story, Look Closer and the Nazar pieces. Behind the hero picture is a cusped (many-lobed) arch niche in gold thread with a kalash on top, and a faint jaali lattice sits behind the whole hero. An evil-eye charm hangs over the Nazar campaign.
- **Shine and motion:** gold foil headings that shimmer, sparkles, light that sweeps across buttons and pictures, a light that climbs the hero niche to the kalash every few seconds, the charm's slow swing, the collection ribbon, and sections that reveal as they scroll into view. Loops pause while their section is off screen. Visitors whose device asks for reduced motion get a still page.
- **WhatsApp:** WhatsApp's own mark in WhatsApp green, fixed at the bottom right of every page. Its "Chat with the Studio" label shows once per visit.
- **Phones:** content is centred, except the footer link columns, which stay left-aligned. The collections strip, the Look Closer details and the quick view pictures have arrows.
- **Accessibility:** skip link, visible focus rings, keyboard support (Esc closes menus, arrow keys move between Look Closer tabs), alt text on every image, one H1 and an unbroken heading order.
- **Checked** in Chrome at 390, 768 and 1366 px wide on 8 Dec 2026, on both pages: no horizontal scrolling, no console errors, headings and buttons in Title Case.
- **One accessibility trade-off:** the pause button for animations was removed at the client's request. Several decorative loops run for longer than five seconds, which WCAG 2.2.2 (Pause, Stop, Hide) asks to be pausable. The reduced-motion setting still stops them, but a strict audit would flag it.

## Moving it to WordPress / WooCommerce

| Section | Suggested build |
|---|---|
| A. Announcement bar | Three messages in theme options or ACF. |
| B. Header and mega menus | `wp_nav_menu` with a custom walker for the two mega panels. The search becomes WooCommerce product search; the bag count uses WooCommerce cart fragments. |
| C. Hero | ACF fields on the front page: main image, small video, captions and buttons. |
| D. Shop by Collection | Product categories with category images. |
| E. The SADQA Edit | A WooCommerce product loop (for example, products tagged "Edit"). The Sale tag comes from `is_on_sale()`. Quick view loads product data over AJAX or the REST API. |
| F. Story | Page content or ACF fields. |
| G. Look Closer | An ACF repeater: image or video, title, note, linked product. |
| H. Nazar campaign | A "Nazar" product category or tag. |
| I. Client Diaries | WooCommerce product reviews or a reviews plugin. |
| J. Instagram | An Instagram feed plugin, or a hand-picked ACF gallery. |
| L. Footer | Footer menus plus theme options for the address, phone, hours and the Instagram link. |
| Wishlist page | YITH WooCommerce Wishlist or TI WooCommerce Wishlist, styled to match. The Ask About These Pieces WhatsApp message needs a small custom snippet. |
| WhatsApp button | A click-to-chat plugin (for example Joinchat or Click to Chat), or a few lines in the theme. |
| Size guide | One global size chart, or a size-chart plugin. |

Bootstrap can be loaded by the theme, or trimmed to the components the page uses: offcanvas, modal, collapse, carousel and toast.

## Problems found on the current site

Worth raising with the client:

1. The contact email is info@rklifecare.com.
2. "Support 24/7" conflicts with the Monday to Saturday hours.
3. The About Us page and /sale return "page not found", and most footer links go nowhere ("#").
4. The blog contains test posts.
5. Typos: the product "The Golden Hour – Draped Glamour Se", and "Sadqa Jewellary" in the menu.
6. The Instagram feed on the site is broken.
7. The Nazar Espresso set has only one photo; the second is a duplicate.
8. The jewellery line has no products yet.

## Questions for the client

1. Can we use real client reviews, with names and permission?
2. What is the correct contact email?
3. Is there a founder or studio story, with photos, for the Our Story page?
4. When does the jewellery line launch?
5. Are there more photos of the Nazar Espresso set and the Back to the 90s dress?
