import { security, type SecurityPrinciple } from "@/config/content";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { KeyOwnershipArt, OfflineArt, RecoveryArt, VerifyArt } from "@/components/illustrations/LineArt";
import { Info } from "lucide-react";
import type { ReactElement } from "react";

const art: Record<SecurityPrinciple["id"], (p: { className?: string }) => ReactElement> = {
  keys: KeyOwnershipArt,
  offline: OfflineArt,
  recovery: RecoveryArt,
  verify: VerifyArt,
};

export function Security() {
  return (
    <section id="security" aria-labelledby="security-title" className="relative overflow-hidden bg-graphite py-section">
      {/* Faint engraved grid, echoing the guilloché on the card */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.05] [background-image:linear-gradient(var(--color-platinum)_1px,transparent_1px),linear-gradient(90deg,var(--color-platinum)_1px,transparent_1px)] [background-size:96px_96px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)]"
      />
      <Container className="relative">
        <SectionHeading id="security-title" title={security.headline} intro={security.intro} />

        <ul className="mt-20 grid border-t border-line md:grid-cols-2 lg:mt-24">
          {security.principles.map((p, i) => {
            const Art = art[p.id];
            return (
              <li
                key={p.id}
                className={
                  "grid gap-8 border-b border-line py-12 sm:grid-cols-[10rem_1fr] sm:gap-10 md:py-14 " +
                  (i % 2 === 0 ? "md:border-r md:pr-12" : "md:pl-12")
                }
              >
                <Art className="w-36 sm:w-40" />
                <div>
                  <h3 className="font-display text-title">{p.title}</h3>
                  <p className="mt-4 text-muted">{p.text}</p>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="mt-10 flex max-w-3xl gap-3 text-small text-muted">
          <Info aria-hidden size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-gold" />
          {security.disclaimer}
        </p>
      </Container>
    </section>
  );
}
