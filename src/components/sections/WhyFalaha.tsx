import { benefits } from "@/config/content";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ConceptTag } from "@/components/ui/Pending";
import { ShieldArt, SimplicityArt } from "@/components/illustrations/LineArt";

const get = (id: (typeof benefits)[number]["id"]) => benefits.find((b) => b.id === id)!;

/**
 * Four benefits in an asymmetric 7/5 · 5/7 arrangement: two photographic panels,
 * two line-illustration panels, so no two neighbours share a treatment.
 */
export function WhyFalaha() {
  const ownership = get("ownership");
  const sec = get("security");
  const simple = get("simplicity");
  const premium = get("premium");

  return (
    <section id="features" aria-labelledby="features-title" className="relative bg-graphite py-section">
      <Container>
        <SectionHeading id="features-title" title="Why Falaha." align="split" intro="Four commitments behind every design decision." />

        <div className="mt-16 grid gap-px overflow-hidden bg-line ring-1 ring-line lg:mt-24 lg:grid-cols-12">
          {/* Ownership — photographic */}
          <article className="relative isolate flex min-h-[36rem] flex-col justify-end overflow-hidden bg-obsidian p-8 md:p-12 lg:col-span-7 lg:min-h-[40rem]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/studio-pair.webp"
              alt={`${siteConfig.marketing.imageryLabel} — Falaha Hardware and Card Wallet still life`}
              width={1800}
              height={1125}
              loading="lazy"
              decoding="async"
              className="absolute inset-x-0 top-0 -z-10 h-[50%] w-full object-cover object-[50%_45%] sm:h-[62%] lg:h-[72%]"
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 top-[30%] -z-10 bg-linear-to-t from-obsidian from-50% to-transparent sm:top-[40%]" />
            <ConceptTag className="absolute right-6 top-6" />
            <h3 className="font-display text-[2.4rem] leading-none tracking-[-0.02em] md:text-[3rem]">{ownership.title}</h3>
            <p className="mt-4 max-w-md text-platinum/85">{ownership.text}</p>
          </article>

          {/* Security — illustration */}
          <article className="flex flex-col justify-between gap-10 bg-graphite p-8 md:p-12 lg:col-span-5">
            <ShieldArt className="w-52" />
            <div>
              <h3 className="font-display text-[2rem] leading-none tracking-[-0.02em]">{sec.title}</h3>
              <p className="mt-4 max-w-sm text-muted">{sec.text}</p>
            </div>
          </article>

          {/* Simplicity — illustration */}
          <article className="flex flex-col justify-between gap-10 bg-graphite p-8 md:p-12 lg:col-span-5">
            <SimplicityArt className="w-64" />
            <div>
              <h3 className="font-display text-[2rem] leading-none tracking-[-0.02em]">{simple.title}</h3>
              <p className="mt-4 max-w-sm text-muted">{simple.text}</p>
            </div>
          </article>

          {/* Premium experience — macro photograph */}
          <article className="relative isolate flex min-h-[26rem] flex-col justify-end overflow-hidden bg-obsidian p-8 md:p-12 lg:col-span-7">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/card-detail.webp"
              alt={`${siteConfig.marketing.imageryLabel} — Falaha Card Wallet engraving detail`}
              width={1400}
              height={1050}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 -z-10 size-full object-cover"
            />
            <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-tr from-obsidian via-obsidian/55 to-transparent" />
            <ConceptTag className="absolute right-6 top-6" />
            <h3 className="font-display text-[2.4rem] leading-none tracking-[-0.02em] md:text-[3rem]">{premium.title}</h3>
            <p className="mt-4 max-w-md text-platinum/85">{premium.text}</p>
          </article>
        </div>
      </Container>
    </section>
  );
}
