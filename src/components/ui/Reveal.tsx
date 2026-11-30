"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { revealUp, viewportOnce } from "@/lib/motion";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

/** A single, quiet entrance used for section headings — not on every element. */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      variants={revealUp}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}
