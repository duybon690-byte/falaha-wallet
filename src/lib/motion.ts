/** Shared motion tokens. Durations are short and eased; nothing loops except the hero float. */
export const EASE_VAULT = [0.22, 1, 0.36, 1] as const;

export const revealUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_VAULT } },
};

export const viewportOnce = { once: true, amount: 0.3 } as const;
