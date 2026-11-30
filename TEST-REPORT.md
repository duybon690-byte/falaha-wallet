# Test report: Falaha Wallet static site

Date: 1 December 2026

## Environment and method

The build environment had no network access, so `next`, `framer-motion`, `lucide-react` and `@types/react` could not be installed. Available: React 19.2, TypeScript 6, Tailwind CSS 4.3 core, esbuild, Playwright 1.63 with Chromium.

To verify the real source anyway, `verification/build.mjs`:

1. bundles the project's unmodified `src/` files with esbuild, honouring the `@/*` path alias;
2. server-renders each App Router page (`/`, `/privacy/`, `/terms/`, not-found) inside `RootLayout` with `react-dom/server`, and emits `<head>` tags from each page's `metadata` export;
3. hydrates every page in the browser with `hydrateRoot`;
4. compiles `src/app/globals.css` with the Tailwind v4 compiler;
5. generates `robots.txt` and `sitemap.xml` by calling `src/app/robots.ts` and `src/app/sitemap.ts`;
6. copies `public/` and writes a static export.

Stand-ins (`verification/shims`) replace `framer-motion` (the subset used: motion elements, variants, whileInView/hover/tap, AnimatePresence, useScroll, useTransform, useReducedMotion, MotionConfig), `lucide-react` (via the Lucide set in react-icons) and `next/font/local`.

## Results

### TypeScript

`tsc --strict --noUnusedLocals --noUnusedParameters` over all 35 source files: **0 errors**.
This was checked against minimal declaration stubs for React, Next, Framer Motion and Lucide, so it covers the project's own types (props, config shapes, nullability, imports). It is not a substitute for `npm run typecheck` against the real packages.

### Static export

Built successfully: 4 HTML pages, `robots.txt`, `sitemap.xml`, 40 files, 1.6 MB in total (11 WebP renders ≈ 0.5 MB).

### Browser tests (Playwright, Chromium): 83 of 83 passed

- **Pages:** `/`, `/privacy/`, `/terms/` and `/404.html` load with no console errors or warnings, including hydration. Each has exactly one `<h1>`. Every `<img>` has alt text. Every visible image decodes, and every image URL returns 200.
- **Links:** all 49 internal links across the pages resolve (pages return 200, anchor targets exist).
- **Navigation:** the six nav links scroll to their sections. The header is fixed, transparent at the top and solid after scrolling. The active section is highlighted. The Discover Wallet CTA is visible on desktop.
- **CTAs:** Explore Wallet, Discover Security, Discover Wallet, Explore Falaha Wallet and Contact Us all reach their targets.
- **Showcase:** "Explore Card Wallet" opens the showcase on the Card Wallet. The tabs switch products. Scrolling drives Front → Side → Back → Detail. The `/#showcase-card` deep link preselects the card.
- **FAQ:** 7 questions with the first open. Click opens one and closes the other, and clicking again closes it. ArrowDown moves focus and Enter toggles. 2 unannounced answers are flagged "To be confirmed".
- **Contact form:** an empty submit shows 3 errors and focuses the first. An invalid email is rejected. A valid submit says nothing was sent. No network request is made on submit. The "not connected" notice is shown up front.
- **Mobile (390 × 844, touch):** desktop links are hidden. The menu opens full screen, locks page scroll, moves focus inside and closes on Escape. Menu links navigate and close the menu. The gallery swipes between views. No console errors.
- **Overflow:** no horizontal overflow at 320, 375, 390, 768, 1024, 1280, 1440 or 1920 px.
- **Reduced motion:** the headline renders without animation, smooth scrolling is disabled, no errors.
- **Accessibility and SEO:** the first Tab focuses "Skip to content". Title, description, canonical, Open Graph, Twitter card, favicon, `lang` and JSON-LD are present. `robots.txt` references the sitemap. The sitemap lists 3 URLs. The OG image, icon.svg, apple-icon and favicon are served.

### Visual audit

Screenshots were reviewed at 1440, 1280, 1024 and 390 px wide. Issues found and fixed during the audit:

- the hero headline wrapped, and its line mask clipped the final period;
- the hero device overlapped "CONTROL.";
- a decorative line ran through the hero buttons;
- the mobile menu panel collapsed to the header height (`backdrop-filter` made the header the containing block);
- the navbar CTA showed on small phones because of a utility-class conflict;
- text in the Ownership panel overlapped the photo on mobile;
- the CTA caption rotated with the card;
- the FAQ status pills stretched full width on mobile.

## Not verified here

- `next build` with the real Next.js 16, Framer Motion 12 and Lucide packages. Run `npm install && npm run build` and `npm run typecheck` before deploying.
- Safari and Firefox rendering (only Chromium was available).
- Real-device performance (Lighthouse was not available offline).
