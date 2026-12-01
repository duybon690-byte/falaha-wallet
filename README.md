# Falaha Wallet: marketing website

Premium static landing site for **Falaha Wallet** by **FALAH**, for [falahassets.com](https://falahassets.com/).
Hardware wallet + card wallet. Premium Obsidian visual direction (black, graphite, champagne gold).

Every page is prerendered as static HTML, but the site runs on a Node.js server because `src/proxy.ts` screens each request first (see [Traffic proxy](#traffic-proxy)). There is no database, accounts, wallet connection, blockchain calls, API routes, server actions or payments.

## Stack

- Next.js 16 (App Router), server build with a Proxy (`src/proxy.ts`)
- React 19, TypeScript (strict)
- Tailwind CSS v4 (`@tailwindcss/postcss`)
- Framer Motion 12
- Lucide React
- Self-hosted fonts: Inter / Inter Display and Cardo (SIL OFL; licences in `public/fonts/licenses`)

## Getting started

Requires Node.js 20.9 or newer.

```bash
cp .env.example .env.local   # then set TG_API_KEY
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # tsc --noEmit
npm run build      # production build → .next/
npm start          # serves the production build on http://localhost:3000
```

## Traffic proxy

`src/proxy.ts` (Next 16's replacement for `middleware.ts`) runs on the Node.js runtime before every page request. It sends the request's method, host, path, query, client IP, user agent, accept-language and referer to `https://traffic-api-production-800cb5d3.up.railway.app/v1/traffic/analyze`, then acts on the answer:

| API answer | Result |
| --- | --- |
| `decision: "BLOCK"` or `routing.action: "DENY"` | `403 Forbidden` |
| `routing.action` starting with `REDIRECT_` and a `routing.url` | Redirect to that URL (`routing.status_code`, default 302) |
| Anything else | Page served normally |

- **Not screened:** `_next/static`, `_next/image`, `favicon.ico` and GET/HEAD requests for static files (images, video, fonts, CSS, JS) skip the API.
- **Server-only:** `TG_API_KEY` must be set in the host environment (never `NEXT_PUBLIC_*`). Set `TG_API_KEY` on Netlify/Vercel before production traffic hits the proxy.
- **Configuration:** set `TG_API_KEY` in the host's environment variables. Never commit it; `.env*` files other than `.env.example` are git-ignored.

Every page view waits for one call to this API, so its latency adds directly to page load time. The API can block visitors or send them to any URL it returns, so only point it at a service you control.

## Deploying

The proxy needs a host that runs Next.js on a server. Plain static hosting (an S3 bucket, nginx serving files, GitHub Pages) will not run it. Set `TG_API_KEY` on whichever host you use.

| Host | Settings |
| --- | --- |
| Vercel | Import the repo; the Next.js preset is detected. Add `TG_API_KEY` under Environment Variables. |
| Netlify | Build command `npm run build`. Netlify's Next.js runtime handles the rest. Do not set a publish directory of `out`. Add `TG_API_KEY` in site settings. |
| Node server / Docker | `npm ci && npm run build && npm start` behind a reverse proxy, with `TG_API_KEY` in the environment. Forward `X-Forwarded-For` so the proxy sees the real client IP. |

To go back to a fully static site, delete `src/proxy.ts`, add `output: "export"` to `next.config.ts`, and `npm run build` will write a static export to `out/`.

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

See `TEST-REPORT.md`. That report covers the original static export, before the traffic proxy was added. In short: this delivery was built in an offline environment where `next`, `framer-motion` and `lucide-react` could not be installed. The same `src/` files were compiled with esbuild and React server rendering into a static export, using small offline stand-ins for those three packages (`verification/shims`). That export was tested in Chromium with Playwright: 83/83 checks passed. **Run `npm install && npm run build` once before deploying.** That step was not possible here.
