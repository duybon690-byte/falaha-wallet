import { siteConfig } from "@/config/site";
import { Logo } from "@/components/ui/Logo";
import { Container } from "@/components/ui/Container";

const columns = [
  {
    title: "Products",
    links: [
      { label: "Hardware Wallet", href: "/#wallet-hardware" },
      { label: "Card Wallet", href: "/#wallet-card" },
      { label: "Showcase", href: "/#showcase" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "Security", href: "/#security" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Contact", href: "/#contact" },
      { label: "Privacy Policy", href: "/privacy/" },
      { label: "Terms of Service", href: "/terms/" },
    ],
  },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative border-t border-line bg-obsidian pt-20 pb-10">
      <Container>
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <a href="/" aria-label="Falaha Wallet home" className="inline-block rounded-sm">
              <Logo />
            </a>
            <p className="mt-6 max-w-sm text-small text-muted">{siteConfig.tagline}</p>
            {/* Social links render only when verified profiles are added to siteConfig.socials. */}
            {siteConfig.socials.length > 0 ? (
              <ul className="mt-6 flex gap-5">
                {siteConfig.socials.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} className="text-small text-platinum hover:text-gold" rel="noopener noreferrer" target="_blank">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
            {columns.map((col) => (
              <div key={col.title}>
                <h2 className="font-sans text-micro font-medium text-white">{col.title}</h2>
                <ul className="mt-5 space-y-3">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} className="text-small text-muted transition-colors duration-300 hover:text-gold">
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="inlay mt-16 opacity-60" />

        <div className="mt-8 flex flex-col gap-4 text-micro text-muted md:flex-row md:items-start md:justify-between">
          <p>
            © {year} {siteConfig.brand}. All rights reserved.
          </p>
          <p className="max-w-xl md:text-right">{siteConfig.disclaimer} Nothing on this site is financial advice.</p>
        </div>
      </Container>
    </footer>
  );
}
