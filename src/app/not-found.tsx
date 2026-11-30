import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <>
      <Navbar home={false} />
      <main id="main" className="studio grid min-h-[80svh] place-items-center pt-24">
        <Container className="text-center">
          <p className="text-small tabular-nums text-gold">404</p>
          <h1 className="mt-4 font-display text-headline uppercase tracking-headline">This page isn&rsquo;t here.</h1>
          <p className="mx-auto mt-6 max-w-md text-muted">The link may be out of date. Head back to the Falaha Wallet home page.</p>
          <div className="mt-10">
            <Button href="/">Back to home</Button>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
