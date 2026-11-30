"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { products, type ProductId, type ProductView } from "@/config/products";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ConceptTag } from "@/components/ui/Pending";
import { cn } from "@/lib/utils";
import { EASE_VAULT } from "@/lib/motion";

const HASH_PREFIX = "#showcase-";

function StageImage({ view, productId, priority = false }: { view: ProductView; productId: ProductId; priority?: boolean }) {
  if (view.fullBleed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={view.image}
        alt={view.alt}
        width={1400}
        height={1050}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="absolute inset-0 size-full object-cover"
      />
    );
  }
  const tall = productId === "hardware";
  return (
    <div className="absolute inset-0 grid place-items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={view.image}
        alt={view.alt}
        width={tall ? 1000 : 1100}
        height={tall ? 1167 : 864}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={cn("h-auto select-none", tall ? "w-[62%] max-w-[30rem]" : "w-[92%] max-w-[44rem]")}
      />
    </div>
  );
}

function ProductTabs({ value, onChange }: { value: ProductId; onChange: (id: ProductId) => void }) {
  return (
    <div role="tablist" aria-label="Choose a product" className="inline-flex rounded-full p-1 ring-1 ring-inset ring-line">
      {products.map((p) => {
        const selected = p.id === value;
        return (
          <button
            key={p.id}
            role="tab"
            type="button"
            id={`showcase-tab-${p.id}`}
            aria-selected={selected}
            aria-controls="showcase-panel"
            onClick={() => onChange(p.id)}
            className={cn(
              "relative min-h-10 rounded-full px-5 text-small transition-colors duration-300",
              selected ? "text-obsidian" : "text-muted hover:text-white",
            )}
          >
            {selected ? (
              <motion.span
                layoutId="showcase-tab-pill"
                className="absolute inset-0 -z-0 rounded-full bg-gold"
                transition={{ duration: 0.5, ease: EASE_VAULT }}
              />
            ) : null}
            <span className="relative">{p.shortName}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ProductShowcase() {
  const [productId, setProductId] = useState<ProductId>("hardware");
  const [active, setActive] = useState(0);
  const [mobileActive, setMobileActive] = useState(0);
  const blockRefs = useRef<(HTMLDivElement | null)[]>([]);
  const railRef = useRef<HTMLDivElement>(null);
  const product = products.find((p) => p.id === productId)!;
  const view = product.views[active];

  // Deep links: #showcase-hardware / #showcase-card select a product.
  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash;
      if (hash.startsWith(HASH_PREFIX)) {
        const id = hash.slice(HASH_PREFIX.length) as ProductId;
        if (products.some((p) => p.id === id)) setProductId(id);
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const choose = useCallback((id: ProductId) => {
    setProductId(id);
    setMobileActive(0);
    railRef.current?.scrollTo({ left: 0 });
    if (window.location.hash.startsWith(HASH_PREFIX)) {
      window.history.replaceState(null, "", `${HASH_PREFIX}${id}`);
    }
  }, []);

  // Desktop: the view in the middle of the viewport drives the sticky stage.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        });
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    blockRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  // Mobile: track the snapped slide.
  const onRailScroll = () => {
    const el = railRef.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / (el.firstElementChild as HTMLElement).offsetWidth);
    if (i !== mobileActive) setMobileActive(Math.max(0, Math.min(product.views.length - 1, i)));
  };

  const goToView = (i: number) => {
    blockRefs.current[i]?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section id="showcase" aria-labelledby="showcase-title" className="relative bg-obsidian py-section">
      <span id="showcase-hardware" aria-hidden className="absolute top-0 block scroll-mt-16" />
      <span id="showcase-card" aria-hidden className="absolute top-0 block scroll-mt-16" />
      <Container>
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="showcase-title"
            title="Every angle, considered."
            intro="Front, side, back and the details in between. Both products share one set of materials: obsidian, graphite and champagne gold."
          />
          <div className="shrink-0">
            <ProductTabs value={productId} onChange={choose} />
          </div>
        </div>

        {/* Desktop: sticky stage driven by scroll */}
        <div id="showcase-panel" role="tabpanel" aria-labelledby={`showcase-tab-${productId}`} className="mt-16 hidden lg:grid lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <div className="sticky top-24 h-[min(calc(100svh-8rem),52rem)]">
              <div className="studio grain relative size-full overflow-hidden rounded-[2px]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={`${productId}-${view.id}`}
                    className="absolute inset-0"
                    initial={{ opacity: 0, scale: 1.04, filter: "blur(8px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, scale: 0.98, filter: "blur(6px)" }}
                    transition={{ duration: 0.8, ease: EASE_VAULT }}
                  >
                    <StageImage view={view} productId={productId} priority />
                  </motion.div>
                </AnimatePresence>

                <div className="absolute inset-x-6 top-5 flex items-center justify-between text-micro">
                  <span className="text-platinum">{product.name}</span>
                  <ConceptTag />
                </div>

                {/* View rail */}
                <ol className="absolute inset-x-6 bottom-5 grid grid-cols-4 gap-3" aria-label="Views">
                  {product.views.map((v, i) => (
                    <li key={v.id}>
                      <button
                        type="button"
                        onClick={() => goToView(i)}
                        aria-current={i === active ? "step" : undefined}
                        className="group w-full pt-3 text-left text-micro"
                      >
                        <span className="relative block h-px w-full bg-white/15">
                          <motion.span
                            className="absolute inset-y-0 left-0 bg-gold"
                            initial={false}
                            animate={{ width: i <= active ? "100%" : "0%" }}
                            transition={{ duration: 0.6, ease: EASE_VAULT }}
                          />
                        </span>
                        <span className={cn("mt-2 block transition-colors", i === active ? "text-white" : "text-muted group-hover:text-platinum")}>
                          {v.label}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            {product.views.map((v, i) => (
              <div
                key={v.id}
                ref={(el) => {
                  blockRefs.current[i] = el;
                }}
                data-index={i}
                className="flex min-h-[72svh] flex-col justify-center"
              >
                <motion.div
                  animate={{ opacity: i === active ? 1 : 0.28 }}
                  transition={{ duration: 0.5, ease: EASE_VAULT }}
                >
                  <p className="text-small tabular-nums text-gold">
                    {String(i + 1).padStart(2, "0")} of {String(product.views.length).padStart(2, "0")}
                  </p>
                  <h3 className="mt-4 font-display text-[2.6rem] leading-none tracking-[-0.02em]">{v.label} view</h3>
                  <p className="mt-5 max-w-sm text-lead text-muted">{v.caption}</p>
                </motion.div>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile / tablet: swipeable gallery */}
        <div className="mt-12 lg:hidden">
          <div
            ref={railRef}
            onScroll={onRailScroll}
            className="no-scrollbar -mx-gutter flex snap-x snap-mandatory overflow-x-auto scroll-smooth"
            aria-label={`${product.name} views`}
            role="region"
            tabIndex={0}
          >
            {product.views.map((v, i) => (
              <figure key={`${productId}-${v.id}`} className="w-full shrink-0 snap-center px-gutter">
                <div className="studio grain relative aspect-[4/4.6] overflow-hidden rounded-[2px] sm:aspect-[4/3]">
                  <StageImage view={v} productId={productId} priority={i === 0} />
                  <span className="absolute left-4 top-4 text-micro text-platinum">
                    {v.label}
                  </span>
                </div>
                <figcaption className="mt-5 max-w-md text-muted">{v.caption}</figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-between">
            <div className="flex gap-2" aria-hidden>
              {product.views.map((v, i) => (
                <span
                  key={v.id}
                  className={cn("h-px transition-all duration-500", i === mobileActive ? "w-10 bg-gold" : "w-5 bg-white/20")}
                />
              ))}
            </div>
            <ConceptTag />
          </div>
        </div>
      </Container>
    </section>
  );
}
