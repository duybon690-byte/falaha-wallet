"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { EASE_VAULT } from "@/lib/motion";

export type AccordionItem = {
  id: string;
  title: ReactNode;
  meta?: ReactNode;
  content: ReactNode;
};

type AccordionProps = {
  items: AccordionItem[];
  defaultOpenId?: string;
  className?: string;
};

/**
 * Accessible disclosure list (WAI-ARIA accordion pattern).
 * One panel open at a time; keyboard: Enter/Space toggles, Up/Down/Home/End move focus.
 */
export function Accordion({ items, defaultOpenId, className }: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null);
  const baseId = useId();

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const buttons = Array.from(
      (event.currentTarget.closest("[data-accordion]") as HTMLElement).querySelectorAll<HTMLButtonElement>(
        "[data-accordion-trigger]",
      ),
    );
    let next = -1;
    if (event.key === "ArrowDown") next = (index + 1) % buttons.length;
    if (event.key === "ArrowUp") next = (index - 1 + buttons.length) % buttons.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = buttons.length - 1;
    if (next >= 0) {
      event.preventDefault();
      buttons[next]?.focus();
    }
  };

  return (
    <div data-accordion className={cn("border-t border-line", className)}>
      {items.map((item, index) => {
        const open = openId === item.id;
        const triggerId = `${baseId}-trigger-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;
        return (
          <div key={item.id} className="border-b border-line">
            <h3 className="font-sans text-body font-normal">
              <button
                id={triggerId}
                type="button"
                data-accordion-trigger
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenId(open ? null : item.id)}
                onKeyDown={(e) => onKeyDown(e, index)}
                className="group flex w-full items-start justify-between gap-6 py-6 text-left md:py-7"
              >
                <span className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                  <span
                    className={cn(
                      "font-display text-[1.3rem] leading-snug tracking-[-0.01em] transition-colors duration-300 md:text-[1.5rem]",
                      open ? "text-white" : "text-platinum group-hover:text-white",
                    )}
                  >
                    {item.title}
                  </span>
                  {item.meta}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "mt-1 grid size-8 shrink-0 place-items-center rounded-full ring-1 ring-inset transition-all duration-500 ease-vault",
                    open ? "rotate-45 bg-gold text-obsidian ring-gold" : "text-gold ring-gold/40 group-hover:ring-gold",
                  )}
                >
                  <Plus size={16} strokeWidth={1.5} />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {open ? (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  key="panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE_VAULT }}
                  className="overflow-hidden"
                >
                  <div className="max-w-prose pb-8 pr-12 text-muted">{item.content}</div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
