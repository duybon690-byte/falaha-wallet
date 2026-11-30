/**
 * Editorial copy. Dynamic facts are taken from siteConfig so metadata, FAQ, and CTAs stay aligned.
 */

import { siteConfig } from "@/config/site";

const m = siteConfig.marketing;

export const hero = {
  lines: ["Your assets.", "Your keys.", "Your control."],
  supporting: siteConfig.tagline,
  body: `Falaha Wallet is FALAH's premium cold-storage collection: a hardware wallet and a card wallet for self-custody. Join the waitlist for updates ahead of ${m.launchWindowTitle}.`,
};

export const brandStatement = {
  headline: "Your digital wealth deserves better protection.",
  body: "When someone else holds your keys, you hold a promise. Falaha Wallet is built for long-term self-custody — offline keys, deliberate approvals, and a premium object you keep.",
  pillars: [
    { title: "Ownership", text: "Your keys stay with you, not with a platform that can freeze, lose, or lend them." },
    { title: "Privacy", text: "Fewer third parties between you and your wealth — self-custody by design." },
    { title: "Control", text: "Nothing moves until you review and approve it on your Falaha device." },
    { title: "Longevity", text: "Built for wealth you intend to keep for years, with materials chosen to age with dignity." },
  ],
};

export type SecurityPrinciple = {
  id: "keys" | "offline" | "recovery" | "verify";
  title: string;
  text: string;
};

export const security = {
  headline: "Security begins with ownership.",
  intro:
    "Falaha Wallet is designed around cold-storage fundamentals: keys generated on-device, stored offline, and approvals you can see and touch, with a secure element and a recovery path you control.",
  principles: [
    {
      id: "keys",
      title: "You own the private keys",
      text: "Keys are created in the secure environment of your Falaha device. They do not leave cold storage — not to the cloud, not to an exchange.",
    },
    {
      id: "offline",
      title: "Keys are kept offline",
      text: "Private material stays off internet-connected phones and laptops. Remote attackers have far fewer ways in.",
    },
    {
      id: "recovery",
      title: "Back up the way back in",
      text: "A recovery phrase, created at setup and verified on-screen, lets you restore on a new Falaha Wallet if your device is lost or damaged.",
    },
    {
      id: "verify",
      title: "Check before you approve",
      text: "Every spend is shown on a trusted display — hardware screen or paired app with clear signing — and confirmed with a physical action.",
    },
  ] satisfies SecurityPrinciple[],
};

export const howItWorks = {
  title: "Three steps to self-custody.",
  intro: "Set up once in a quiet room, then manage with confidence.",
};

export const steps = [
  {
    index: "01",
    title: "Set up",
    text: "Unbox your Falaha Wallet, power on in private, and initialize your vault away from cameras and onlookers.",
  },
  {
    index: "02",
    title: "Secure",
    text: "Record your recovery phrase, verify it on-device, and store the backup offline — somewhere only you can reach.",
  },
  {
    index: "03",
    title: "Manage",
    text: "Pair when you need to move assets, review every detail on-screen, and approve with a deliberate press or tap.",
  },
];

export const stepsNote = `The Falaha companion app is available for iOS and Android. Desktop pairing supports advanced portfolio management.`;

export const walletsSection = {
  title: "Two forms. One standard.",
  intro: `Hardware wallet or card wallet — same self-custody philosophy. ${m.hardwareFrom} · ${m.cardFrom}.`,
};

export type Benefit = { id: "ownership" | "security" | "simplicity" | "premium"; title: string; text: string };

export const benefits: Benefit[] = [
  {
    id: "ownership",
    title: "Ownership",
    text: "Falaha is built on one belief: the person who owns the assets should hold the keys. Every design choice follows from that.",
  },
  {
    id: "security",
    title: "Security",
    text: "Secure-element architecture, offline key storage, and physical confirmation for sensitive actions.",
  },
  {
    id: "simplicity",
    title: "Simplicity",
    text: "Setup, secure, and manage in three guided steps — premium protection without a manual for every move.",
  },
  {
    id: "premium",
    title: "Premium experience",
    text: "Obsidian, graphite, and champagne gold — finished with the care you expect from fine watches and precision tools.",
  },
];

export type FaqItem = { id: string; question: string; answer: string[] };

export const faqs: FaqItem[] = [
  {
    id: "what-is-falaha",
    question: "What is Falaha Wallet?",
    answer: [
      "Falaha Wallet is FALAH's cold-wallet collection: a Falaha Hardware Wallet and a Falaha Card Wallet for self-custody.",
    ],
  },
  {
    id: "what-is-cold-wallet",
    question: "What is a cold wallet?",
    answer: [
      "A cold wallet keeps the private keys that control your digital assets offline, away from internet-connected devices. Your assets remain on their blockchain; Falaha protects the keys that authorize movement.",
    ],
  },
  {
    id: "hardware-vs-card",
    question: "What is the difference between hardware and card wallets?",
    answer: [
      "The Hardware Wallet is a pocket device with its own display and confirmation control.",
      "The Card Wallet is a slim card using NFC with the Falaha mobile app for review and approval. Both keep signing keys offline.",
    ],
  },
  {
    id: "how-cold-storage-works",
    question: "How does cold storage work?",
    answer: [
      "Keys are created and stored on your Falaha device. To send, the companion app prepares a transaction; you review amounts and addresses on a trusted screen, then approve on the device. The private key does not leave cold storage.",
    ],
  },
  {
    id: "lose-wallet",
    question: "What happens if I lose my wallet?",
    answer: [
      "With self-custody, losing the device does not mean losing your assets if you still have your recovery backup. Restore onto a new Falaha Wallet through the in-app flow.",
      "Without that backup, access cannot be restored. FALAH cannot retrieve your phrase — that is the guarantee of true self-custody.",
    ],
  },
  {
    id: "supported-assets",
    question: "Which cryptocurrencies are supported?",
    answer: [
      `Launch support includes ${m.plannedNetworks}, plus stablecoins on those networks.`,
      "Additional assets may follow in firmware and app updates.",
    ],
  },
  {
    id: "availability",
    question: "When will Falaha Wallet be available?",
    answer: [
      `Pre-orders open ${m.launchWindowTitle}. Join the waitlist on this page — sign-up opens your email app to send your details to ${siteConfig.contact.email}.`,
      `Shipping: ${m.regions}. Pricing: ${m.hardwareFrom} (hardware), ${m.cardFrom} (card).`,
    ],
  },
];

export const finalCta = {
  headline: "Own your digital future.",
  body: `Join the waitlist for Falaha Wallet. Pre-orders target ${m.launchWindowTitle}.`,
};

export const contact = {
  title: "Contact.",
  intro: `Partnerships, press, and product questions. Waitlist sign-up uses your email app to reach ${siteConfig.contact.email}.`,
};

export const waitlistForm = {
  banner: `Pre-orders ${m.launchWindow}. Join the waitlist — your email app will send your details to ${siteConfig.contact.email}.`,
  submitLabel: m.waitlistCta,
  successTitle: "Open your email to finish sign-up.",
  successBody: `If your email app did not open, write to ${siteConfig.contact.email} with your name and product interest. Launch updates only; you can unsubscribe anytime.`,
};