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
    "Falaha Wallet by FALAH: premium hardware and card cold-storage wallets for self-custody. Join the waitlist for launch updates.",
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
    productLineLabel: "Hardware & card wallet",
    imageryLabel: "Falaha Wallet",
    launchWindow: "second half of 2026",
    launchWindowTitle: "Second half of 2026",
    waitlistCta: "Join waitlist",
    regions: "Worldwide, excluding sanctioned jurisdictions",
    hardwareFrom: "From USD 279",
    cardFrom: "From USD 199",
    plannedNetworks: "Bitcoin, Ethereum, major EVM L2s (Arbitrum, Base, Polygon), and Solana",
  },
} as const;