import { brandStatement } from "@/config/content";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

export function BrandStatement() {
  return (
    <section id="overview" aria-labelledby="overview-title" className="relative bg-obsidian py-section">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-7">
            <h2 id="overview-title" className="font-display text-headline uppercase tracking-headline">
              {brandStatement.headline}
            </h2>
          </Reveal>
          <div className="lg:col-span-5 lg:pt-3">
            <p className="font-serif text-[1.45rem] leading-[1.55] text-platinum md:text-[1.6rem]">{brandStatement.body}</p>
          </div>
        </div>

        <dl className="mt-20 grid gap-x-10 sm:grid-cols-2 lg:mt-28 lg:grid-cols-4">
          {brandStatement.pillars.map((p) => (
            <div key={p.title} className="group border-t border-line py-8 transition-colors duration-500 hover:border-gold/60">
              <dt className="font-display text-title text-white">{p.title}</dt>
              <dd className="mt-3 max-w-[22rem] text-small text-muted">{p.text}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
