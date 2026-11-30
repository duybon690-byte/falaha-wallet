import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";

type SectionHeadingProps = {
  id?: string;
  title: string;
  intro?: ReactNode;
  align?: "left" | "split";
  className?: string;
  as?: "h2" | "h3";
};

/**
 * Section headline in the brand's uppercase display voice.
 * "split" places the intro in the right-hand column on large screens.
 */
export function SectionHeading({ id, title, intro, align = "left", className, as: Tag = "h2" }: SectionHeadingProps) {
  return (
    <Reveal
      className={cn(
        align === "split" ? "grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10" : "max-w-4xl",
        className,
      )}
    >
      <Tag
        id={id}
        className={cn(
          "font-display text-headline uppercase tracking-headline",
          align === "split" && "lg:col-span-7",
        )}
      >
        {title}
      </Tag>
      {intro ? (
        <div
          className={cn(
            "max-w-prose text-lead text-muted",
            align === "split" ? "lg:col-span-5 lg:pb-2" : "mt-6",
          )}
        >
          {intro}
        </div>
      ) : null}
    </Reveal>
  );
}
