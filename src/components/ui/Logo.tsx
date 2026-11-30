import { cn } from "@/lib/utils";

/** FALAH monogram: a chamfered plate holding a key-cut "F". */
export function Monogram({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <polygon
        points="22,8 78,8 92,22 92,78 78,92 22,92 8,78 8,22"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
      />
      <polygon points="34,24 70,24 64,32 42,32 42,45 62,45 56,53 42,53 42,76 34,76" fill="currentColor" />
    </svg>
  );
}

/** Wordmark lockup used in the navbar and footer. */
export function Logo({ className, subtitle = true }: { className?: string; subtitle?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <Monogram className="size-7 text-gold" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.05rem] tracking-brand text-white">FALAH</span>
        {subtitle ? <span className="mt-1 text-[0.68rem] tracking-[0.08em] text-muted">Falaha Wallet</span> : null}
      </span>
    </span>
  );
}
