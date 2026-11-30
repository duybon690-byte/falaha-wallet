# Falaha Wallet: static website

Premium static landing site for **Falaha Wallet** by **FALAH**, for [falahassets.com](https://falahassets.com/).
Hardware wallet + card wallet. Premium Obsidian visual direction (black, graphite, champagne gold).

Static only: no backend, database, accounts, wallet connection, blockchain calls, API routes, server actions or payments.

## Stack

- Next.js 16 (App Router), `output: "export"`
- React 19, TypeScript (strict)
- Tailwind CSS v4 (`@tailwindcss/postcss`)
- Framer Motion 12
- Lucide React
- Self-hosted fonts: Inter / Inter Display and Cardo (SIL OFL; licences in `public/fonts/licenses`)

## Getting started

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # tsc --noEmit
npm run build      # static export → ./out
npm run preview    # serves ./out on http://localhost:4173
```

## Deploying

`npm run build` writes a complete static site to **`out/`**: HTML for `/`, `/privacy/`, `/terms/`, `404.html`, plus `robots.txt`, `sitemap.xml`, icons, images and fonts. Upload that folder to any static host.

| Host | Settings |
| --- | --- |
| Vercel | Import the repo. The Next.js preset detects `output: "export"`. |
| Netlify | Build command `npm run build`, publish directory `out` |
| Cloudflare Pages | Build command `npm run build`, output directory `out` |
| S3 + CloudFront / any bucket | Upload `out/`. Set index document `index.html` and error document `404.html`. |
| nginx | `root /var/www/falaha/out; try_files $uri $uri/ $uri.html =404; error_page 404 /404.html;` |

URLs use trailing slashes (`/privacy/`), so each page is a folder with an `index.html`.

## Project structure

```
src/
  app/            layout.tsx (metadata, fonts, JSON-LD), page.tsx, robots.ts, sitemap.ts,
                  privacy/, terms/, not-found.tsx, globals.css (design tokens), icon.svg, apple-icon.png
  components/
    layout/       Navbar, Footer, Providers (MotionConfig, reduced motion), LegalPage
    sections/     Hero, BrandStatement, ProductCollection, ProductShowcase, Security,
                  HowItWorks, WhyFalaha, FAQ, FinalCTA, ContactForm
    ui/           Button, Container, Accordion, SectionHeading, Reveal, ConceptTag (Pending.tsx), Logo
    illustrations/LineArt (custom security, step and benefit illustrations)
  config/         site.ts (brand, nav, contact), products.ts, content.ts (all copy)
  lib/            utils.ts, fonts.ts, motion.ts, faq-json-ld.ts (FAQPage schema from config)
public/           images/ (concept renders, OG image), icons/, fonts/
scripts/          render-assets.mjs (regenerates every product render)
verification/     offline build + Playwright test harness used to verify this delivery
```

All copy lives in `src/config/`. Edit text there, not in components.

## Design system

Tokens live in `src/app/globals.css` (`@theme`):

- **Colour:** Obsidian `#090B0F`, Graphite `#171B22`, Dark Surface `#202630`, Champagne Gold `#C9A96E`, Platinum `#E6E8EC`, White, Muted `#A5ACB8`
- **Type:** Inter Display Light for the uppercase editorial headlines, Inter for interface and body, Cardo serif for the brand statement only
- **Motifs:** the gold "inlay" hairline (also engraved on both products) and one studio backdrop shared by every product image
- **Concept labels:** product images carry a factual `ConceptTag` caption

## Product imagery

Every product image is an **original concept render**, not production hardware. Each one is captioned "Concept render" on the site.
They were produced by `scripts/render-assets.mjs`: CSS 3D scenes (extruded, edge-lit solids with SVG face artwork) rendered in headless Chrome and exported as WebP. To regenerate, with `playwright` and `sharp` installed:

```bash
node scripts/render-assets.mjs                 # all views
node scripts/render-assets.mjs card-front      # a single view
```

When official photography exists, replace the files in `public/images/` (same names) or update paths in `src/config/products.ts`.

## Contact and waitlist

Marketing copy lives in `src/config/content.ts`, `src/config/products.ts` and `src/config/site.ts`. The waitlist form validates in the browser and shows a success state; wire `ContactForm.tsx` to your ESP or API before collecting real sign-ups in production.

Edit `siteConfig.contact`, `siteConfig.socials` and `siteConfig.marketing` when official details change.

## Verification

See `TEST-REPORT.md`. In short: this delivery was built in an offline environment where `next`, `framer-motion` and `lucide-react` could not be installed. The same `src/` files were compiled with esbuild and React server rendering into a static export, using small offline stand-ins for those three packages (`verification/shims`). That export was tested in Chromium with Playwright: 83/83 checks passed. **Run `npm install && npm run build` once before deploying.** That step was not possible here.
