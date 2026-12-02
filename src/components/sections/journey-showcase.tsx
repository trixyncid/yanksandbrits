import { SectionIntro } from "@/components/layout/section";
import { Tilt } from "@/components/motion/interactive";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import type { Bundle } from "@/content/types";
import type { Locale } from "@/i18n/routing";
import { localePath } from "@/lib/utils";
import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";

/** "How it works": every step group from the Homepage editor as a step card, joined by arrows on wide screens. */
export function JourneyShowcase({
  locale,
  journey,
  href,
}: {
  locale: Locale;
  journey: Pick<Bundle["journey"], "eyebrow" | "title" | "body" | "cta" | "columns">;
  href?: string;
}) {
  const ctaHref = href ?? `${localePath(locale, "/contact")}#form`;
  const steps = journey.columns.flatMap((column) => column.groups);
  const columns = steps.length >= 4 ? "lg:grid-cols-4" : steps.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";

  return (
    <section id="journey" className="bg-white">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 md:px-8 md:py-28">
        <Reveal>
          <SectionIntro center eyebrow={journey.eyebrow} title={journey.title} body={journey.body} />
        </Reveal>

        <Stagger as="ol" className={`mt-14 grid gap-5 sm:grid-cols-2 ${columns}`}>
          {steps.map((step, index) => (
            <StaggerItem key={step.heading} as="li" className="relative flex">
              {/* The tilt sits inside the list item: the item's own transform belongs to the stagger animation. */}
              <Tilt className="flex w-full flex-col rounded-3xl border border-line bg-surface p-6 transition-[border-color,box-shadow] duration-300 hover:border-brand/30 hover:shadow-[0_24px_50px_rgb(37_60_161/0.12)]">
                <p className="text-xs font-semibold tracking-[0.08em] text-brand uppercase">Step · {String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 text-lg text-ink">{step.heading}</h3>
                <ul className="mt-4 space-y-2.5">
                  {step.items.map((item) => (
                    <li key={item} className="flex gap-2.5 text-[0.95rem] leading-6 text-muted">
                      <Check className="mt-1 size-4 shrink-0 text-brand" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Tilt>
              {index < steps.length - 1 ? (
                <span
                  className="absolute top-1/2 -right-[1.625rem] z-10 hidden size-8 -translate-y-1/2 place-items-center rounded-full bg-brand text-white shadow-[0_6px_16px_rgb(37_60_161/0.35)] lg:grid"
                  aria-hidden="true"
                >
                  <ArrowRight className="size-4" />
                </span>
              ) : null}
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal className="mt-12 flex justify-center">
          <Link
            href={ctaHref}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-7 text-base font-semibold text-white shadow-[0_10px_30px_rgb(37_60_161/0.3)] transition-all hover:-translate-y-0.5 hover:bg-brand-deep"
          >
            {journey.cta}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
