"use client";

import { motion } from "framer-motion";
import { products, type Product } from "@/config/products";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { walletsSection } from "@/config/content";
import { siteConfig } from "@/config/site";
import { ConceptTag } from "@/components/ui/Pending";
import { cn } from "@/lib/utils";
import { EASE_VAULT } from "@/lib/motion";

function ProductPanel({ product, flip }: { product: Product; flip: boolean }) {
  const titleId = `wallet-${product.id}-title`;
  return (
    <article
      id={`wallet-${product.id}`}
      aria-labelledby={titleId}
      className="grid scroll-mt-24 items-center gap-10 lg:grid-cols-12 lg:gap-16"
    >
      {/* Visual */}
      <motion.div
        className={cn(
          "studio group relative isolate overflow-hidden rounded-[2px] lg:col-span-7",
          flip && "lg:order-2",
        )}
        initial="rest"
        whileHover="hover"
        animate="rest"
      >
        <div className="relative grid aspect-[4/3.6] place-items-center sm:aspect-[4/3]">
          <motion.img
            src={product.heroImage.src}
            alt={product.heroImage.alt}
            width={product.heroImage.width}
            height={product.heroImage.height}
            loading="lazy"
            decoding="async"
            className={cn(
              "h-auto select-none",
              product.id === "hardware" ? "w-[58%] max-w-[26rem]" : "w-[86%] max-w-[40rem]",
            )}
            variants={{
              rest: { scale: 1, rotate: 0, y: 0 },
              hover: { scale: 1.035, rotate: product.id === "hardware" ? -1.5 : 1.5, y: -8 },
            }}
            transition={{ duration: 1.1, ease: EASE_VAULT }}
          />
        </div>
        {/* Hover light pass */}
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-linear-to-r from-transparent via-white/[0.06] to-transparent"
          style={{ skewX: -12 }}
          variants={{ rest: { x: "0%" }, hover: { x: "450%" } }}
          transition={{ duration: 1.4, ease: EASE_VAULT }}
        />
        <div className="absolute inset-x-5 bottom-4 flex items-center justify-between">
          <ConceptTag />
          <span className="font-display text-micro tracking-brand text-muted/70">FALAH</span>
        </div>
      </motion.div>

      {/* Copy */}
      <div className={cn("lg:col-span-5", flip && "lg:order-1")}>
        <div className="flex flex-wrap items-center gap-3 text-small text-muted">
          <span className="tabular-nums text-gold">Product {product.index}</span>
          <span aria-hidden className="h-px w-6 bg-line" />
          <span className="rounded-full px-2.5 py-0.5 text-micro text-platinum ring-1 ring-inset ring-platinum/20">
            {product.status}
          </span>
        </div>
        <h3 id={titleId} className="mt-5 font-display text-[2.25rem] leading-[1.05] tracking-[-0.02em] md:text-[2.75rem]">
          {product.name}
        </h3>
        <p className="mt-3 font-display text-lead text-platinum">{product.summary}</p>
        <p className="mt-5 text-muted">{product.description}</p>

        <ul className="mt-8 space-y-5">
          {product.benefits.map((b) => (
            <li key={b.title} className="grid grid-cols-[1.25rem_1fr] gap-x-3">
              <span aria-hidden className="mt-[0.7rem] h-px w-3 bg-gold" />
              <div>
                <p className="text-platinum">{b.title}</p>
                <p className="text-small text-muted">{b.text}</p>
              </div>
            </li>
          ))}
        </ul>

        <dl className="mt-9 divide-y divide-line border-y border-line">
          {product.specs.map((s) => (
            <div key={s.label} className="flex items-center justify-between gap-4 py-3">
              <dt className="text-small text-muted">{s.label}</dt>
              <dd className="text-right text-small text-platinum">{s.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-micro text-muted">{siteConfig.marketing.specNotice}</p>

        <div className="mt-9">
          <Button href={`#showcase-${product.id}`} variant="secondary">
            Explore {product.shortName}
          </Button>
        </div>
      </div>
    </article>
  );
}

export function ProductCollection() {
  return (
    <section id="wallets" aria-labelledby="wallets-title" className="relative bg-graphite py-section">
      <Container>
        <SectionHeading id="wallets-title" title={walletsSection.title} align="split" intro={walletsSection.intro} />
        <div className="mt-20 space-y-24 lg:mt-28 lg:space-y-36">
          {products.map((p, i) => (
            <ProductPanel key={p.id} product={p} flip={i % 2 === 1} />
          ))}
        </div>
      </Container>
    </section>
  );
}
