"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "quiet";

type BaseProps = {
  variant?: Variant;
  className?: string;
  children: ReactNode;
};

type LinkProps = BaseProps & { href: string; type?: never; onClick?: () => void };
type ActionProps = BaseProps & { href?: never; type?: "button" | "submit"; onClick?: () => void };

const styles: Record<Variant, string> = {
  primary:
    "bg-gold text-obsidian hover:bg-gold-hi shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_10px_30px_-12px_rgba(201,169,110,0.55)]",
  secondary:
    "text-platinum ring-1 ring-inset ring-platinum/25 hover:ring-gold/70 hover:text-white bg-white/[0.02] hover:bg-white/[0.04]",
  quiet: "text-platinum hover:text-gold px-0! min-h-0! after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:bg-current after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-500",
};

/**
 * Primary actions. The gold variant carries a one-pass light sweep on hover —
 * the same light that moves across the product renders.
 */
export function Button({ variant = "primary", className, children, href, type, onClick }: LinkProps | ActionProps) {
  const classes = cn(
    "group relative isolate inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-full px-7 text-small font-medium tracking-[0.01em] transition-[background-color,color,box-shadow] duration-300 ease-vault",
    variant === "quiet" && "overflow-visible",
    styles[variant],
    className,
  );

  const sweep =
    variant === "primary" ? (
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 -left-1/2 -z-10 w-1/2 -skew-x-12 bg-linear-to-r from-transparent via-white/45 to-transparent opacity-0 transition-none group-hover:translate-x-[320%] group-hover:opacity-100 group-hover:transition-transform group-hover:duration-[900ms] group-hover:ease-vault motion-reduce:hidden"
      />
    ) : null;

  const tap = { scale: 0.98 };

  if (href) {
    return (
      <motion.a href={href} onClick={onClick} className={classes} whileTap={tap}>
        {sweep}
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button type={type ?? "button"} onClick={onClick} className={classes} whileTap={tap}>
      {sweep}
      {children}
    </motion.button>
  );
}
