import { SectionIntro } from "@/components/layout/section";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import type { Testimonial } from "@/lib/testimonials/schema";
import { Quote } from "lucide-react";
import Image from "next/image";

/** Quotes from the CMS (Testimonials) as a card wall. The heading comes from the Homepage editor. */
export function TestimonialsShowcase({ intro, items }: { intro: { eyebrow: string; title: string; previous: string; next: string }; items: Testimonial[] }) {
  if (items.length === 0) return null;
  const columns = items.length === 1 ? "max-w-2xl mx-auto" : items.length === 2 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3";

  return (
    <section id="testimonials" className="bg-surface">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 md:px-8 md:py-28">
        <Reveal>
          <SectionIntro center eyebrow={intro.eyebrow} title={intro.title} />
        </Reveal>

        <Stagger as="ul" className={`mt-14 grid gap-5 ${columns}`}>
          {items.map((item) => (
            <StaggerItem key={item.id} as="li">
              <figure className="flex h-full flex-col rounded-3xl border border-line bg-white p-7 shadow-[0_1px_2px_rgb(25_27_34/0.04)]">
                <Quote className="size-7 text-brand/25" aria-hidden="true" />
                <blockquote className="mt-4 flex-1 text-lg leading-8 text-ink">{item.quote}</blockquote>
                <figcaption className="mt-7 flex items-center gap-3 border-t border-line pt-5">
                  {item.photo ? (
                    <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-sand">
                      <Image src={item.photo} alt="" fill className="object-cover" sizes="44px" />
                    </span>
                  ) : (
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent-soft font-semibold text-brand" aria-hidden="true">
                      {item.name.charAt(0)}
                    </span>
                  )}
                  <span>
                    <span className="block font-semibold text-ink">{item.name}</span>
                    {item.role ? <span className="block text-sm text-muted">{item.role}</span> : null}
                  </span>
                </figcaption>
              </figure>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
