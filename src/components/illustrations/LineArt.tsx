"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { EASE_VAULT } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Custom line illustrations in the FALAH material language:
 * platinum hairlines for structure, champagne gold for the element that matters.
 * Gold strokes draw on once when the illustration scrolls into view.
 */
type FrameProps = { children: ReactNode; className?: string; label?: string };

function Frame({ children, className, label }: FrameProps) {
  return (
    <motion.svg
      viewBox="0 0 160 120"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("block h-auto", className ?? "w-full")}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.6 }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {children}
    </motion.svg>
  );
}

const draw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: (i = 0) => ({
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 1.4, delay: 0.15 + i * 0.12, ease: EASE_VAULT },
      opacity: { duration: 0.2, delay: 0.15 + i * 0.12 },
    },
  }),
};

function Gold({ d, i = 0, width = 1.6 }: { d: string; i?: number; width?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <path d={d} stroke="var(--color-gold)" strokeWidth={width} />;
  return <motion.path d={d} stroke="var(--color-gold)" strokeWidth={width} variants={draw} custom={i} />;
}

const P = "var(--color-platinum)";
const hair = { stroke: P, strokeOpacity: 0.32, strokeWidth: 1 } as const;

/* Security ------------------------------------------------------------ */

export function KeyOwnershipArt({ className }: { className?: string }) {
  return (
    <Frame className={className}>
      {/* palm / vault plate */}
      <rect x="30" y="22" width="100" height="76" rx="10" {...hair} />
      <rect x="38" y="30" width="84" height="60" rx="6" {...hair} strokeDasharray="2 4" />
      {/* key */}
      <Gold d="M58 60 a12 12 0 1 1 24 0 a12 12 0 1 1 -24 0 Z" />
      <Gold d="M82 60 H112 M104 60 V68 M96 60 V66" i={1} />
      <circle cx="70" cy="60" r="3" fill="var(--color-gold)" />
    </Frame>
  );
}

export function OfflineArt({ className }: { className?: string }) {
  return (
    <Frame className={className}>
      {/* network on the left, severed */}
      <circle cx="30" cy="40" r="4" {...hair} />
      <circle cx="22" cy="74" r="4" {...hair} />
      <circle cx="46" cy="86" r="4" {...hair} />
      <path d="M33 42 L52 58 M25 71 L52 60 M45 82 L54 64" {...hair} />
      <path d="M58 60 h10" {...hair} strokeDasharray="2 3" />
      {/* gap */}
      <path d="M74 50 l8 20 M82 50 l-8 20" stroke={P} strokeOpacity="0.5" strokeWidth="1" />
      {/* offline vault */}
      <Gold d="M96 34 h40 a6 6 0 0 1 6 6 v40 a6 6 0 0 1 -6 6 h-40 a6 6 0 0 1 -6 -6 v-40 a6 6 0 0 1 6 -6 Z" />
      <Gold d="M108 58 h16 v14 h-16 Z M111 58 v-5 a5 5 0 0 1 10 0 v5" i={1} />
    </Frame>
  );
}

export function RecoveryArt({ className }: { className?: string }) {
  return (
    <Frame className={className}>
      {/* backup sheet with word slots */}
      <rect x="28" y="20" width="62" height="82" rx="4" {...hair} />
      {[0, 1, 2, 3, 4, 5].map((r) => (
        <path key={r} d={`M36 ${34 + r * 11} h18 M60 ${34 + r * 11} h22`} {...hair} />
      ))}
      {/* restore arc to new device */}
      <Gold d="M96 44 C 116 30, 136 40, 138 58" />
      <Gold d="M132 54 l6 5 l5 -6" i={1} />
      <rect x="112" y="66" width="30" height="38" rx="6" {...hair} />
      <Gold d="M121 85 l4 4 l8 -9" i={2} />
    </Frame>
  );
}

export function VerifyArt({ className }: { className?: string }) {
  return (
    <Frame className={className}>
      {/* computer */}
      <rect x="16" y="32" width="60" height="42" rx="4" {...hair} />
      <path d="M36 84 h20 M46 74 v10" {...hair} />
      <path d="M26 46 h30 M26 54 h22 M26 62 h26" {...hair} />
      {/* handoff */}
      <path d="M82 54 h14" {...hair} strokeDasharray="2 3" />
      {/* device with screen + button */}
      <rect x="104" y="22" width="40" height="76" rx="9" {...hair} />
      <rect x="110" y="30" width="28" height="30" rx="3" {...hair} />
      <Gold d="M114 44 l6 6 l12 -13" />
      <Gold d="M124 72 m-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0" i={1} />
    </Frame>
  );
}

/* How it works -------------------------------------------------------- */

export function SetUpArt({ className }: { className?: string }) {
  return (
    <Frame className={className}>
      {/* open box */}
      <path d="M34 62 L80 80 L126 62 L126 98 L80 114 L34 98 Z" {...hair} />
      <path d="M80 80 V114" {...hair} />
      <path d="M34 62 L20 48 L66 32 L80 46 M126 62 L140 48 L94 32 L80 46" {...hair} />
      {/* device lifting out */}
      <Gold d="M68 14 h24 a4 4 0 0 1 4 4 v40 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-40 a4 4 0 0 1 4 -4 Z" />
      <Gold d="M80 50 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0" i={1} />
    </Frame>
  );
}

export function SecureArt({ className }: { className?: string }) {
  return (
    <Frame className={className}>
      <rect x="40" y="18" width="80" height="86" rx="6" {...hair} />
      {[0, 1, 2, 3].map((r) => (
        <path key={r} d={`M52 ${36 + r * 12} h22 M82 ${36 + r * 12} h26`} {...hair} />
      ))}
      {/* folded into a sealed envelope / safe line */}
      <Gold d="M40 86 L80 104 L120 86" />
      <Gold d="M74 92 h12 v10 h-12 Z M77 92 v-3 a3 3 0 0 1 6 0 v3" i={1} />
    </Frame>
  );
}

export function ManageArt({ className }: { className?: string }) {
  return (
    <Frame className={className}>
      <rect x="56" y="12" width="48" height="96" rx="11" {...hair} />
      <rect x="63" y="22" width="34" height="44" rx="4" {...hair} />
      <path d="M69 34 h22 M69 42 h16" {...hair} />
      <Gold d="M70 54 l5 5 l12 -12" />
      <Gold d="M80 86 m-10 0 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0" i={1} />
      <path d="M28 86 h18 M114 86 h18" {...hair} strokeDasharray="2 4" />
    </Frame>
  );
}

/* Why Falaha ---------------------------------------------------------- */

export function ShieldArt({ className }: { className?: string }) {
  return (
    <Frame className={className}>
      <path d="M80 12 L124 28 V60 C124 86 104 102 80 110 C56 102 36 86 36 60 V28 Z" {...hair} />
      <Gold d="M80 26 L112 38 V60 C112 80 98 92 80 98 C62 92 48 80 48 60 V38 Z" />
      <Gold d="M68 60 l8 8 l16 -18" i={1} />
    </Frame>
  );
}

export function SimplicityArt({ className }: { className?: string }) {
  return (
    <Frame className={className}>
      <path d="M20 60 H140" {...hair} />
      {[34, 80, 126].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={60} r={i === 2 ? 12 : 9} stroke={P} strokeOpacity="0.32" />
          <Gold d={`M${x} ${60 - (i === 2 ? 12 : 9)} a${i === 2 ? 12 : 9} ${i === 2 ? 12 : 9} 0 1 1 -0.01 0`} i={i} width={1.4} />
        </g>
      ))}
    </Frame>
  );
}
