import localFont from "next/font/local";

/**
 * Self-hosted fonts (Latin subset, WOFF) — no third-party font requests at runtime.
 * Inter / Inter Display and Cardo are licensed under the SIL Open Font License (see public/fonts/licenses).
 */
export const interDisplay = localFont({
  src: [
    { path: "../../public/fonts/InterDisplay-Light.woff", weight: "300", style: "normal" },
    { path: "../../public/fonts/InterDisplay-Regular.woff", weight: "400", style: "normal" },
  ],
  variable: "--font-inter-display",
  display: "swap",
  preload: true,
});

export const inter = localFont({
  src: [
    { path: "../../public/fonts/Inter-Regular.woff", weight: "400", style: "normal" },
    { path: "../../public/fonts/Inter-Medium.woff", weight: "500", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
  preload: true,
});

export const cardo = localFont({
  src: [
    { path: "../../public/fonts/Cardo-Regular.woff", weight: "400", style: "normal" },
    { path: "../../public/fonts/Cardo-Italic.woff", weight: "400", style: "italic" },
  ],
  variable: "--font-cardo",
  display: "swap",
  preload: false,
});
