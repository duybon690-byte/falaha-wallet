import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { siteConfig } from "@/config/site";
import { cardo, inter, interDisplay } from "@/lib/fonts";
import { Providers } from "@/components/layout/Providers";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "Falaha Wallet",
    "FALAH",
    "cold wallet",
    "hardware wallet",
    "card wallet",
    "self-custody",
    "cold storage",
    "digital asset protection",
  ],
  authors: [{ name: siteConfig.brand, url: siteConfig.url }],
  creator: siteConfig.brand,
  publisher: siteConfig.brand,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    locale: siteConfig.locale,
    images: [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: "Falaha Wallet: Your assets. Your keys. Your control." }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#090B0F",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteConfig.brand,
  url: siteConfig.url,
  description: siteConfig.description,
  logo: `${siteConfig.url}/icons/icon-512.png`,
  email: siteConfig.contact.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: "475 Brannan St, Suite 230",
    addressLocality: "San Francisco",
    addressRegion: "CA",
    postalCode: "94107",
    addressCountry: "US",
  },
  brand: { "@type": "Brand", name: siteConfig.name, description: siteConfig.tagline },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${interDisplay.variable} ${inter.variable} ${cardo.variable}`}
    >
      <body suppressHydrationWarning>
        <a
          href="#main"
          className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-gold px-5 py-3 text-small font-medium text-obsidian transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <Providers>{children}</Providers>
        <script
          type="application/ld+json"
          // Static, trusted JSON — no user input.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </body>
    </html>
  );
}
