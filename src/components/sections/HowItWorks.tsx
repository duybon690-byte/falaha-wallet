"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { howItWorks, steps, stepsNote } from "@/config/content";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ManageArt, SecureArt, SetUpArt } from "@/components/illustrations/LineArt";

const arts = [SetUpArt, SecureArt, ManageArt];

export function HowItWorks() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const progress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="how-it-works" aria-labelledby="how-title" className="relative bg-obsidian py-section">
      <Container>
        <SectionHeading id="how-title" title={howItWorks.title} align="split" intro={howItWorks.intro} />

        <ol ref={ref} className="relative mt-20 grid gap-14 md:grid-cols-3 md:gap-10 lg:mt-24">
          {/* Connecting inlay that fills as you scroll */}
          <span aria-hidden className="absolute left-0 right-0 top-[1.1rem] hidden h-px bg-line md:block" />
          <motion.span
            aria-hidden
            style={{ scaleX: progress }}
            className="absolute left-0 right-0 top-[1.1rem] hidden h-px origin-left bg-gold md:block"
          />
          {/* Vertical version on mobile */}
          <span aria-hidden className="absolute bottom-0 left-[1.1rem] top-0 w-px bg-line md:hidden" />
          <motion.span
            aria-hidden
            style={{ scaleY: progress }}
            className="absolute bottom-0 left-[1.1rem] top-0 w-px origin-top bg-gold md:hidden"
          />

          {steps.map((s, i) => {
            const Art = arts[i];
            return (
              <li key={s.index} className="relative pl-14 md:pl-0">
                <span className="absolute left-0 top-0 grid size-[2.2rem] place-items-center rounded-full bg-obsidian text-small tabular-nums text-gold ring-1 ring-inset ring-gold/60 md:relative">
                  {s.index}
                </span>
                <div className="mt-0 md:mt-10">
                  <div className="studio mb-8 grid aspect-[4/3] place-items-center rounded-[2px] ring-1 ring-inset ring-line">
                    <Art className="w-[62%]" />
                  </div>
                  <h3 className="font-display text-title uppercase tracking-[0.02em]">{s.title}</h3>
                  <p className="mt-3 max-w-xs text-muted">{s.text}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <p className="mt-14 max-w-2xl text-small text-muted">{stepsNote}</p>
      </Container>
    </section>
  );
}
