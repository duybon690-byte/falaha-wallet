import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: siteConfig.description,
  alternates: { canonical: "/terms/" },
};

export default function TermsPage() {
  const m = siteConfig.marketing;
  return (
    <LegalPage title="Terms of Service">
      <p>
        By using {siteConfig.url}, you agree to these terms. They apply to this website and to waitlist or contact
        requests you send to {siteConfig.contact.email}.
      </p>
      <h2>What this site is</h2>
      <p>
        {siteConfig.url} presents Falaha Wallet while it is {m.developmentStatus.toLowerCase()}. It does not process
        payments, connect to wallets or blockchains, or provide customer accounts at checkout.
      </p>
      <h2>Product information</h2>
      <p>{siteConfig.disclaimer}</p>
      <p>
        Target pre-orders: {m.launchWindowTitle}. Planned pricing: {m.hardwareFrom} (hardware), {m.cardFrom} (card).
        Shipping is planned for {m.regions}. Final terms appear at checkout when sales open.
      </p>
      <h2>Waitlist</h2>
      <p>
        Joining the waitlist does not guarantee allocation, pricing, or delivery dates. Pre-order terms and warranties
        will be provided when checkout is available.
      </p>
      <h2>No financial advice</h2>
      <p>Content about digital assets and self-custody is educational only. It is not investment, legal, or tax advice.</p>
      <h2>Limitation of liability</h2>
      <p>
        The site is provided &ldquo;as is&rdquo;. To the extent permitted by law, FALAH is not liable for indirect or
        consequential damages arising from your use of this website.
      </p>
      <h2>Contact</h2>
      <p>
        <a className="text-platinum hover:text-gold" href={`mailto:${siteConfig.contact.email}`}>
          {siteConfig.contact.email}
        </a>
      </p>
    </LegalPage>
  );
}