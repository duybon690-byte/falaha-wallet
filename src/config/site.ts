/**
 * Single source of truth for brand, SEO, contact, and site-wide messaging.
 * Page copy in content.ts and products.ts should align with these values.
 */

export type NavItem = { label: string; href: string };

export const siteConfig = {
  brand: "FALAH",
  name: "Falaha Wallet",
  url: "https://falahassets.com",
  title: "Falaha Wallet — Your assets. Your keys. Your control.",
  description:
    "Falaha Wallet by FALAH: hardware and card cold-storage wallets in development. Design previews, planned specs, and waitlist for launch in the second half of 2026.",
  tagline: "A new standard for digital asset protection.",
  locale: "en_US",
  ogImage: "/images/og-image.png",

  nav: [
    { label: "Overview", href: "#overview" },
    { label: "Wallets", href: "#wallets" },
    { label: "Security", href: "#security" },
    { label: "Features", href: "#features" },
    { label: "FAQ", href: "#faq" },
    { label: "Contact", href: "#contact" },
  ] satisfies NavItem[],

  contact: {
    email: "wallet@falahassets.com",
    address: "FALAH — 475 Brannan St, Suite 230, San Francisco, CA 94107, USA",
  },

  socials: [
    { label: "X", href: "https://x.com/falahassets" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/falahassets" },
  ] satisfies NavItem[],

  marketing: {
    developmentStatus: "In development",
    imageryLabel: "Design preview",
    launchWindow: "second half of 2026",
    launchWindowTitle: "Second half of 2026",
    waitlistCta: "Join waitlist",
    regions: "Worldwide, excluding sanctioned jurisdictions",
    hardwareFrom: "From USD 279",
    cardFrom: "From USD 199",
    plannedNetworks: "Bitcoin, Ethereum, major EVM L2s (Arbitrum, Base, Polygon), and Solana",
    specNotice: "Planned for launch. Specifications, pricing, and certifications may change before release.",
  },

  disclaimer:
    "Images are design previews, not production hardware. Planned specifications, pricing, launch timing, and certifications may change before FALAH releases final product documentation.",
} as const;