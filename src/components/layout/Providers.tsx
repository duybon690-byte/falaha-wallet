"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";

/** Respect the visitor's reduced-motion preference across every Framer Motion component. */
export function Providers({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
