import type { ReactNode } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <Navbar home={false} />
      <main id="main" className="bg-obsidian pt-36 pb-section">
        <Container className="max-w-3xl!">
          <h1 className="font-display text-headline uppercase tracking-headline">{title}</h1>
          <div className="mt-12 space-y-6 text-muted [&_h2]:mt-12 [&_h2]:font-display [&_h2]:text-title [&_h2]:text-white">
            {children}
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}