"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { hero } from "@/config/content";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { ConceptTag } from "@/components/ui/Pending";
import { EASE_VAULT } from "@/lib/motion";

/**
 * The page's one orchestrated moment: the three headline lines rise out of their own
 * baselines, then the device arrives under a single pass of studio light.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const deviceY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 140]);
  const deviceRotate = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -4]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -60]);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.2]);

  return (
    <section
      id="top"
      ref={ref}
      aria-labelledby="hero-title"
      className="grain relative isolate overflow-hidden bg-obsidian pt-28 pb-16 sm:pt-32 lg:min-h-[max(100svh,46rem)] lg:pt-36 lg:pb-20"
    >
      {/* Studio light pooling behind the device */}
      <motion.div
        aria-hidden
        style={{ opacity: glowOpacity }}
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_42%_55%_at_74%_46%,rgba(201,169,110,0.17),transparent_70%),radial-gradient(ellipse_70%_80%_at_70%_40%,#1a1f28_0%,#0f1218_45%,#090b0f_80%)] max-lg:bg-[radial-gradient(ellipse_80%_45%_at_50%_68%,rgba(201,169,110,0.16),transparent_70%),radial-gradient(ellipse_100%_70%_at_50%_60%,#1a1f28_0%,#0f1218_50%,#090b0f_85%)]"
      />

      <div className="relative mx-auto grid max-w-site grid-cols-1 px-gutter lg:grid-cols-12">
        <motion.div style={{ y: textY }} className="relative z-20 lg:col-span-12 lg:row-start-1">
          <h1
            id="hero-title"
            className="font-display text-[clamp(2.75rem,1rem+6.6vw,7rem)] font-light uppercase leading-[0.9] tracking-display text-white"
          >
            {hero.lines.map((line, i) => (
              <span key={line} className="block overflow-hidden whitespace-nowrap pb-[0.06em]">
                <motion.span
                  className="block"
                  initial={{ y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1.1, delay: 0.15 + i * 0.13, ease: EASE_VAULT }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.75, ease: EASE_VAULT }}
            className="mt-10 max-w-[34rem] lg:mt-14"
          >
            <div className="inlay mb-7 w-24 bg-gold!" />
            <p className="font-display text-title text-white">{hero.supporting}</p>
            <p className="mt-4 text-body text-muted">{hero.body}</p>
            <div className="mt-9 flex flex-col gap-3 xs:flex-row xs:flex-wrap">
              <Button href="#wallets">Explore Wallet</Button>
              <Button href="#security" variant="secondary">
                Discover Security
              </Button>
            </div>
          </motion.div>
        </motion.div>

        {/* Device */}
        <motion.div
          style={{ y: deviceY, rotate: deviceRotate }}
          className="pointer-events-none relative z-10 mx-auto -mt-2 w-[min(78vw,26rem)] max-lg:order-first max-lg:mb-2 sm:w-[min(62vw,28rem)] lg:absolute lg:top-[-2.5rem] lg:right-[calc(var(--spacing-gutter)-3.5rem)] lg:mt-0 lg:w-[min(40vw,37rem)]"
        >
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.6, delay: 0.35, ease: EASE_VAULT }}
            className="relative"
          >
            <motion.div
              animate={reduce ? undefined : { y: [0, -10, 0] }}
              transition={reduce ? undefined : { duration: 7, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              className="relative"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hardware-hero.webp"
                alt={`${siteConfig.marketing.imageryLabel} — Falaha Hardware Wallet with display and gold button`}
                width={1400}
                height={1500}
                fetchPriority="high"
                decoding="async"
                className="h-auto w-full select-none"
              />
              {/* One pass of light across the glass */}
              <motion.span
                aria-hidden
                initial={{ x: "-120%", opacity: 0 }}
                animate={{ x: "160%", opacity: [0, 1, 0] }}
                transition={{ duration: 1.8, delay: 1.5, ease: "easeInOut" }}
                className="absolute inset-y-[12%] left-[20%] w-[35%] bg-linear-to-r from-transparent via-white/12 to-transparent mix-blend-screen"
                style={{ skewX: -12, maskImage: "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)" }}
              />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      <div className="relative mx-auto mt-12 flex max-w-site items-end justify-between px-gutter lg:absolute lg:inset-x-0 lg:bottom-8 lg:mt-0">
        <ConceptTag label={siteConfig.marketing.productLineLabel} />
        <a
          href="#overview"
          className="hidden items-center gap-3 text-micro text-muted transition-colors hover:text-gold sm:inline-flex"
        >
          Scroll to explore
          <span aria-hidden className="relative h-9 w-px overflow-hidden bg-line">
            <motion.span
              className="absolute inset-x-0 top-0 h-1/2 bg-gold"
              animate={reduce ? undefined : { y: ["-100%", "200%"] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            />
          </span>
        </a>
      </div>
    </section>
  );
}
