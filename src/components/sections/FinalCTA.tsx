"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { contact, finalCta } from "@/config/content";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ContactForm } from "@/components/sections/ContactForm";

export function FinalCTA() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const cardY = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 60, reduce ? 0 : -60]);
  const cardRotate = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : -6, reduce ? 0 : 4]);

  return (
    <>
      <section aria-labelledby="cta-title" className="grain relative isolate overflow-hidden bg-obsidian">
        <div ref={ref} className="studio relative">
          <Container className="relative grid items-center gap-10 py-section lg:grid-cols-12">
            <div className="relative z-10 lg:col-span-7">
              <h2 id="cta-title" className="font-display text-display font-light uppercase tracking-display">
                {finalCta.headline}
              </h2>
              <p className="mt-8 max-w-md text-lead text-muted">{finalCta.body}</p>
              <div className="mt-10 flex flex-col gap-3 xs:flex-row xs:flex-wrap">
                <Button href="#contact">{siteConfig.marketing.waitlistCta}</Button>
                <Button href="#wallets" variant="secondary">
                  Explore Falaha Wallet
                </Button>
              </div>
            </div>
            <div className="relative lg:col-span-5">
              <motion.div style={{ y: cardY, rotate: cardRotate }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/card-hero.webp"
                  alt={`${siteConfig.marketing.imageryLabel} — Falaha Card Wallet at an angle`}
                  width={1100}
                  height={864}
                  loading="lazy"
                  decoding="async"
                  className="mx-auto h-auto w-full max-w-[36rem]"
                />
              </motion.div>
              <p className="mt-4 text-center text-micro text-muted">
                {siteConfig.marketing.hardwareFrom} · {siteConfig.marketing.cardFrom}
              </p>
            </div>
          </Container>
        </div>
      </section>

      <section id="contact" aria-labelledby="contact-title" className="relative border-t border-line bg-graphite py-section">
        <Container className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 id="contact-title" className="font-display text-headline uppercase tracking-headline">
              {contact.title}
            </h2>
            <p className="mt-6 max-w-sm text-muted">{contact.intro}</p>
            <dl className="mt-10 divide-y divide-line border-y border-line">
              <div className="flex items-center justify-between gap-4 py-4">
                <dt className="text-small text-muted">Email</dt>
                <dd>
                  <a className="text-platinum hover:text-gold" href={`mailto:${siteConfig.contact.email}`}>
                    {siteConfig.contact.email}
                  </a>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-4">
                <dt className="text-small text-muted">Website</dt>
                <dd>
                  <a className="text-platinum transition-colors hover:text-gold" href={siteConfig.url}>
                    falahassets.com
                  </a>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-4">
                <dt className="text-small text-muted">Launch</dt>
                <dd className="text-platinum">{siteConfig.marketing.launchWindow}</dd>
              </div>
              <div className="flex flex-col gap-2 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <dt className="text-small text-muted">Studio</dt>
                <dd className="text-platinum sm:text-right">{siteConfig.contact.address}</dd>
              </div>
            </dl>
          </div>
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </Container>
      </section>
    </>
  );
}