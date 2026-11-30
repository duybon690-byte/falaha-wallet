"use client";

import { faqs } from "@/config/content";
import { Container } from "@/components/ui/Container";
import { Accordion } from "@/components/ui/Accordion";
import { Reveal } from "@/components/ui/Reveal";

export function FAQ() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="relative bg-obsidian py-section">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <Reveal className="lg:sticky lg:top-28">
              <h2 id="faq-title" className="font-display text-headline uppercase tracking-headline">
                Questions, answered.
              </h2>
              <p className="mt-6 max-w-sm text-muted">
                Everything you need to choose hardware, card, or both — and how Falaha fits your self-custody life.
              </p>
            </Reveal>
          </div>
          <div className="lg:col-span-8">
            <Accordion
              defaultOpenId={faqs[0]?.id}
              items={faqs.map((f) => ({
                id: f.id,
                title: f.question,
                content: (
                  <div className="space-y-4">
                    {f.answer.map((para) => (
                      <p key={para.slice(0, 24)}>{para}</p>
                    ))}
                  </div>
                ),
              }))}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}