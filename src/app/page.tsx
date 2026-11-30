import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { BrandStatement } from "@/components/sections/BrandStatement";
import { ProductCollection } from "@/components/sections/ProductCollection";
import { ProductShowcase } from "@/components/sections/ProductShowcase";
import { Security } from "@/components/sections/Security";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { WhyFalaha } from "@/components/sections/WhyFalaha";
import { FAQ } from "@/components/sections/FAQ";
import { FinalCTA } from "@/components/sections/FinalCTA";
import { buildFaqPageJsonLd } from "@/lib/faq-json-ld";

const faqPageJsonLd = buildFaqPageJsonLd();

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd) }}
      />
      <Navbar />
      <main id="main">
        <Hero />
        <BrandStatement />
        <ProductCollection />
        <ProductShowcase />
        <Security />
        <HowItWorks />
        <WhyFalaha />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </>
  );
}
