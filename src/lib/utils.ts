/** Join class names, skipping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Build an absolute URL on the canonical domain. */
export function absoluteUrl(path = "/"): string {
  const base = "https://falahassets.com";
  return new URL(path, base).toString();
}

/** Simple, permissive email check for client-side validation only. */
export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}
