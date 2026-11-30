import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: siteConfig.description,
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        This policy describes how {siteConfig.brand} (&ldquo;FALAH&rdquo;, &ldquo;we&rdquo;) handles information when you
        visit {siteConfig.url} or request Falaha Wallet launch updates.
      </p>
      <h2>Waitlist and contact</h2>
      <p>
        The waitlist on the home page opens your email app with a pre-filled message to{" "}
        <a className="text-platinum hover:text-gold" href={`mailto:${siteConfig.contact.email}`}>
          {siteConfig.contact.email}
        </a>
        . If you send that email, we receive your name, email address, and product interest. You may also contact us
        directly at the same address.
      </p>
      <h2>Hosting and logs</h2>
      <p>
        This site is a static export. Our hosting provider may keep standard server logs (IP address, browser type,
        pages visited). This build does not use third-party advertising or analytics scripts.
      </p>
      <h2>Cookies</h2>
      <p>We do not use non-essential cookies on public pages in this build.</p>
      <h2>How we use your information</h2>
      <p>
        We use waitlist and contact emails to send launch updates, pre-order information, and product news. You may
        unsubscribe from marketing emails at any time.
      </p>
      <h2>Retention</h2>
      <p>We keep contact data until you unsubscribe or ask us to delete it, or until it is no longer needed for launch communications.</p>
      <h2>Product information on this site</h2>
      <p>{siteConfig.disclaimer}</p>
      <h2>Privacy contact</h2>
      <p>
        <a className="text-platinum hover:text-gold" href={`mailto:${siteConfig.contact.email}`}>
          {siteConfig.contact.email}
        </a>
      </p>
    </LegalPage>
  );
}