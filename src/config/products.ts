/**
 * Product copy aligned with siteConfig.
 */

import { siteConfig } from "@/config/site";

const m = siteConfig.marketing;
const img = m.imageryLabel;

export type ProductId = "hardware" | "card";

export type ProductView = {
  id: "front" | "side" | "back" | "detail";
  label: string;
  caption: string;
  image: string;
  alt: string;
  fullBleed?: boolean;
};

export type SpecRow = { label: string; value: string };

export type Product = {
  id: ProductId;
  index: string;
  name: string;
  shortName: string;
  status: string;
  summary: string;
  description: string;
  benefits: { title: string; text: string }[];
  specs: SpecRow[];
  heroImage: { src: string; alt: string; width: number; height: number };
  views: ProductView[];
};

const specNetworks = "BTC, ETH, EVM L2s, SOL";
const specSecurity = "Secure element, PIN + passphrase";

export const products: Product[] = [
  {
    id: "hardware",
    index: "01",
    name: "Falaha Hardware Wallet",
    shortName: "Hardware Wallet",
    status: "Waitlist open",
    summary: "Pocket vault for keys that stay offline.",
    description: "A compact obsidian form with display and champagne-gold confirmation control.",
    benefits: [
      {
        title: "Made for cold storage",
        text: "Keeps private keys off internet-connected devices.",
      },
      {
        title: "Confirm by hand",
        text: "Dedicated screen and tactile control for deliberate approvals.",
      },
      {
        title: "Quiet, machined form",
        text: "Obsidian, graphite, and gold accents in a precision industrial design.",
      },
    ],
    specs: [
      { label: "Supported networks", value: specNetworks },
      { label: "Connectivity", value: "USB-C, Bluetooth Low Energy" },
      { label: "Security", value: specSecurity },
      { label: "Dimensions", value: "58 × 88 × 8 mm; 76 g" },
    ],
    heroImage: {
      src: "/images/hardware-front.webp",
      alt: `${img} — Falaha Hardware Wallet with display and gold button`,
      width: 1000,
      height: 1167,
    },
    views: [
      {
        id: "front",
        label: "Front",
        caption: "Display and gold confirmation control.",
        image: "/images/hardware-front.webp",
        alt: `${img} — front of Falaha Hardware Wallet`,
      },
      {
        id: "side",
        label: "Side",
        caption: "Graphite frame with gold edge.",
        image: "/images/hardware-side.webp",
        alt: `${img} — side profile of Falaha Hardware Wallet`,
      },
      {
        id: "back",
        label: "Back",
        caption: "Brushed graphite and FALAH mark.",
        image: "/images/hardware-back.webp",
        alt: `${img} — back of Falaha Hardware Wallet`,
      },
      {
        id: "detail",
        label: "Detail",
        caption: "Gold chamfer and button.",
        image: "/images/hardware-detail.webp",
        alt: `${img} — detail of Falaha Hardware Wallet corner`,
        fullBleed: true,
      },
    ],
  },
  {
    id: "card",
    index: "02",
    name: "Falaha Card Wallet",
    shortName: "Card Wallet",
    status: "Waitlist open",
    summary: "Card-sized cold storage for everyday carry.",
    description: "Slim obsidian and metal card with champagne-gold edge and guilloché engraving.",
    benefits: [
      {
        title: "Card-sized cold storage",
        text: "Self-custody in a format that fits where your cards already live.",
      },
      {
        title: "Tap to sign",
        text: "NFC pairing with the Falaha app for review and approval on the go.",
      },
      {
        title: "Engraved, not printed",
        text: "Guilloché linework, gold edge, and engraved FALAH mark.",
      },
    ],
    specs: [
      { label: "Supported networks", value: specNetworks },
      { label: "How it connects", value: "NFC + Falaha mobile app" },
      { label: "Security", value: specSecurity },
      { label: "Dimensions", value: "85.6 × 54 mm; ISO card" },
    ],
    heroImage: {
      src: "/images/card-front.webp",
      alt: `${img} — Falaha Card Wallet with gold edge`,
      width: 1100,
      height: 864,
    },
    views: [
      {
        id: "front",
        label: "Front",
        caption: "Obsidian, guilloché, and gold mark.",
        image: "/images/card-front.webp",
        alt: `${img} — front of Falaha Card Wallet`,
      },
      {
        id: "side",
        label: "Edge",
        caption: "Continuous champagne-gold edge.",
        image: "/images/card-side.webp",
        alt: `${img} — edge of Falaha Card Wallet`,
      },
      {
        id: "back",
        label: "Back",
        caption: "Brushed graphite and monogram.",
        image: "/images/card-back.webp",
        alt: `${img} — back of Falaha Card Wallet`,
      },
      {
        id: "detail",
        label: "Detail",
        caption: "Engraving and gold edge.",
        image: "/images/card-detail.webp",
        alt: `${img} — detail of Falaha Card Wallet`,
        fullBleed: true,
      },
    ],
  },
];

export const getProduct = (id: ProductId) => products.find((p) => p.id === id)!;