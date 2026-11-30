/**
 * Product copy aligned with siteConfig (development status, planned specs, imagery label).
 */

import { siteConfig } from "@/config/site";

const m = siteConfig.marketing;
const preview = m.imageryLabel;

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

const specNetworks = "BTC, ETH, EVM L2s, SOL (planned)";
const specSecurity = "Secure element, PIN + passphrase (planned)";

export const products: Product[] = [
  {
    id: "hardware",
    index: "01",
    name: "Falaha Hardware Wallet",
    shortName: "Hardware Wallet",
    status: m.developmentStatus,
    summary: "Planned pocket vault for keys that stay offline.",
    description: `${preview}: a compact obsidian form with display and champagne-gold confirmation control. ${m.specNotice}`,
    benefits: [
      {
        title: "Made for cold storage",
        text: "Designed to keep private keys off internet-connected devices.",
      },
      {
        title: "Confirm by hand",
        text: "Planned dedicated screen and tactile control for deliberate approvals.",
      },
      {
        title: "Quiet, machined form",
        text: "Obsidian, graphite, and gold accents in the planned industrial design.",
      },
    ],
    specs: [
      { label: "Supported networks", value: specNetworks },
      { label: "Connectivity", value: "USB-C, Bluetooth Low Energy (planned)" },
      { label: "Security", value: specSecurity },
      { label: "Dimensions", value: "58 × 88 × 8 mm; 76 g (target)" },
    ],
    heroImage: {
      src: "/images/hardware-front.webp",
      alt: `${preview} — Falaha Hardware Wallet with display and gold button`,
      width: 1000,
      height: 1167,
    },
    views: [
      {
        id: "front",
        label: "Front",
        caption: `${preview}: display and gold confirmation control.`,
        image: "/images/hardware-front.webp",
        alt: `${preview} — front of Falaha Hardware Wallet`,
      },
      {
        id: "side",
        label: "Side",
        caption: `${preview}: graphite frame with gold edge.`,
        image: "/images/hardware-side.webp",
        alt: `${preview} — side profile of Falaha Hardware Wallet`,
      },
      {
        id: "back",
        label: "Back",
        caption: `${preview}: brushed graphite and FALAH mark.`,
        image: "/images/hardware-back.webp",
        alt: `${preview} — back of Falaha Hardware Wallet`,
      },
      {
        id: "detail",
        label: "Detail",
        caption: `${preview}: gold chamfer and button.`,
        image: "/images/hardware-detail.webp",
        alt: `${preview} — detail of Falaha Hardware Wallet corner`,
        fullBleed: true,
      },
    ],
  },
  {
    id: "card",
    index: "02",
    name: "Falaha Card Wallet",
    shortName: "Card Wallet",
    status: m.developmentStatus,
    summary: "Planned card-sized cold storage for everyday carry.",
    description: `${preview}: slim obsidian and metal card with champagne-gold edge and guilloché engraving. ${m.specNotice}`,
    benefits: [
      {
        title: "Card-sized cold storage",
        text: "Self-custody in a format that fits where your cards already live.",
      },
      {
        title: "Tap to sign",
        text: "Planned NFC pairing with the Falaha app for review and approval on the go.",
      },
      {
        title: "Engraved, not printed",
        text: "Guilloché linework, gold edge, and engraved FALAH mark in the planned design.",
      },
    ],
    specs: [
      { label: "Supported networks", value: specNetworks },
      { label: "How it connects", value: "NFC + Falaha mobile app (planned)" },
      { label: "Security", value: specSecurity },
      { label: "Dimensions", value: "85.6 × 54 mm; ISO card (target)" },
    ],
    heroImage: {
      src: "/images/card-front.webp",
      alt: `${preview} — Falaha Card Wallet with gold edge`,
      width: 1100,
      height: 864,
    },
    views: [
      {
        id: "front",
        label: "Front",
        caption: `${preview}: obsidian, guilloché, and gold mark.`,
        image: "/images/card-front.webp",
        alt: `${preview} — front of Falaha Card Wallet`,
      },
      {
        id: "side",
        label: "Edge",
        caption: `${preview}: continuous champagne-gold edge.`,
        image: "/images/card-side.webp",
        alt: `${preview} — edge of Falaha Card Wallet`,
      },
      {
        id: "back",
        label: "Back",
        caption: `${preview}: brushed graphite and monogram.`,
        image: "/images/card-back.webp",
        alt: `${preview} — back of Falaha Card Wallet`,
      },
      {
        id: "detail",
        label: "Detail",
        caption: `${preview}: engraving and gold edge.`,
        image: "/images/card-detail.webp",
        alt: `${preview} — detail of Falaha Card Wallet`,
        fullBleed: true,
      },
    ],
  },
];

export const getProduct = (id: ProductId) => products.find((p) => p.id === id)!;