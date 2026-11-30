import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export function ConceptTag({
  className,
  label = siteConfig.marketing.imageryLabel,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-micro text-muted", className)}>
      <span aria-hidden className="h-px w-5 bg-gold/70" />
      {label}
    </span>
  );
}