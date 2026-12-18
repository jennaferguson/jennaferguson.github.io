JENNA FERGUSON PORTFOLIO - REVIEWED EDITION

Open index.html to preview, or upload the folder contents to your static host.
No build step is required. Google Fonts require internet; fallback fonts are provided.

Updates:
- Replaced header and footer logo with the supplied PNG.
- Refined the blush/black editorial theme and condensed headline typography.
- Improved responsive layouts and image sizing.
- Removed scroll-triggered reveal effects.
- Added keyboard-friendly navigation and gallery viewer.
- Gallery viewer supports Escape, Left/Right arrows and returns keyboard focus.
- Desktop cursor effects respect reduced-motion preferences and keep a native-pointer fallback.
- Contact form posts to FormSubmit and shows inline submission status.

Verification:
13 HTML pages checked at 1440, 768, 390 and 320 pixels wide.
No missing local links/assets, broken images, horizontal overflow or JavaScript exceptions found.
Navigation, project filters, gallery keyboard controls, cursor effects and reduced motion tested.

Before public launch:
The supplied resume PDF is unchanged and includes private address/reference contact information.
Replace assets/Jenna-Ferguson-Resume.pdf with a public-safe version if desired.
The rhode project includes all six slides and the original PDF.
Academic brand analyses are labeled as coursework, not commissioned client work.

Latest additions: My Boy Boone academic case study with both original PDFs; supplied transparent circular profile picture on homepage. Campaign metrics are clearly labeled proposed targets.

DIRECT EMAIL FORM SETUP
1. Deploy the website to your public HTTPS domain.
2. Submit the contact form once from that domain.
3. Jenna must open the FormSubmit activation email and confirm the form.
4. Submit another test after activation and verify receipt in her inbox (including spam).
Form submissions are processed by the third-party FormSubmit service.
No email password or API key is embedded in the website.
Delivery has not been live-tested or activated by the website builder.

TYPOGRAPHY/MOBILE REVIEW: See TYPOGRAPHY-MOBILE-REVIEW.md for the complete audit, implemented fixes, test scope and limitations.

CORS FIX: Contact form now uses a native HTTPS POST, not AJAX. The visitor navigates to FormSubmit for submission/verification. Confirm the activation email and test actual delivery after deployment. No live email delivery has been verified.


MOTION UPDATE (December 2026)
- New files: assets/motion.css and assets/motion.js, loaded on every page after style.css and main.js.
- Homepage: short intro curtain on the first visit of a browser session (click or any key skips it),
  animated hero, rotating text ring around the portrait, marquee band, count-up numbers, drawn skill icons.
- All pages: word-by-word headline entrance, scroll reveals, page transitions (Chrome, Edge, Safari 18.2+),
  scroll progress bar, header that hides on scroll down, card tilt and hover effects, magnetic buttons,
  "View" cursor on project cards, back-to-top button.
- Lightbox: previous/next buttons and phone swipe.
- Content is only hidden while motion.js runs and the visitor allows motion. With reduced motion or
  without JavaScript, everything shows immediately. A 3.5 second fallback reveals the page if a script fails.
- Fonts now load with <link> tags instead of a CSS @import. Link preview image: assets/og-image.jpg.
- Homepage photo: assets/profile.webp with assets/profile.jpg fallback (about 60 KB instead of 2 MB).

SUMMER FEED UPDATE (December 2026)
- New files: assets/summer.css (summer colors: light yellow, pinks, baby blue, plus feed styles) and
  assets/feed.js (feed behaviour). Both load on every page after motion.css / motion.js.
- Homepage "Selected Work" is now a phone that scrolls through her posts as the visitor scrolls the page.
- projects.html is a social-style profile: highlight bubbles filter by category (also via ?cat=branding,
  print, social, campaign), Feed / Grid tabs, posts with swipeable image carousels, likes (double-tap or
  heart, saved in the visitor's own browser only), share, and "View project".
- Feed images live in assets/feed/ (540 px and 1080 px WebP). The posts are written out in the HTML;
  to add a project, copy an existing <article class="post"> in projects.html and a <article class="p-post">
  in index.html, and add a matching <a class="tile"> for the grid.
- With reduced motion turned on, the phone becomes a normal scrollable box. Without JavaScript,
  every post is still shown.
