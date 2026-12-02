import { SectionIntro } from "@/components/layout/section";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import type { Bundle } from "@/content/types";
import type { Program } from "@/lib/programs/types";
import type { Locale } from "@/i18n/routing";
import { cn, localePath } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const tilts = ["md:-rotate-3", "md:rotate-2", "md:-rotate-2", "md:rotate-3"];

/** Programs as stacked service cards: number and name, a tilted photo, then summary, facts, and the next step. */
export function ProgramsShowcase({
  locale,
  intro,
  programs,
  className,
}: {
  locale: Locale;
  intro: Pick<Bundle["programsIntro"], "eyebrow" | "title" | "body" | "see">;
  programs: Program[];
  className?: string;
}) {
  return (
    <section id="programs" className={cn("relative isolate bg-accent-soft/60", className)}>
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <div className="mx-auto w-full max-w-5xl px-5 py-20 md:px-8 md:py-28">
        <Reveal>
          <SectionIntro center eyebrow={intro.eyebrow} title={intro.title} body={intro.body} />
        </Reveal>

        <Stagger as="ol" className="mt-14 grid gap-5">
          {programs.map((program, index) => {
            const href = localePath(locale, `/programs/${program.slug}`);
            return (
              <StaggerItem key={program.slug} as="li">
                <article className="group relative grid items-center gap-6 rounded-3xl border border-line bg-white p-5 transition-shadow duration-300 hover:shadow-[0_24px_50px_rgb(37_60_161/0.12)] md:grid-cols-[1fr_1.1fr_1.2fr] md:gap-8 md:p-7">
                  <div className="flex h-full flex-row items-center justify-between gap-4 md:flex-col md:items-start">
                    <span className="rounded-full border border-line px-2.5 py-0.5 text-xs font-semibold text-muted tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                    <h3 className="font-display text-2xl leading-tight text-ink md:text-[1.75rem]">
                      <Link href={href} className="after:absolute after:inset-0 md:after:content-none">
                        {program.name}
                      </Link>
                    </h3>
                  </div>
                  <div className={cn("relative aspect-[16/10] overflow-hidden rounded-2xl bg-sand shadow-[0_18px_40px_rgb(25_27_34/0.14)] transition-transform duration-500 group-hover:rotate-0", tilts[index % tilts.length])}>
                    <Image src={program.image} alt={program.imageAlt} fill className="object-cover" sizes="(min-width: 768px) 340px, 100vw" />
                  </div>
                  <div>
                    <p className="text-[0.95rem] leading-7 text-muted">{program.summary}</p>
                    <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                      {program.duration ? (
                        <div>
                          <dt className="sr-only">Duration</dt>
                          <dd className="font-semibold text-ink">{program.duration}</dd>
                        </div>
                      ) : null}
                      {program.formatLabel ? (
                        <div>
                          <dt className="sr-only">Format</dt>
                          <dd className="text-muted">{program.formatLabel}</dd>
                        </div>
                      ) : null}
                    </dl>
                    <Link
                      href={href}
                      aria-label={`${intro.see}: ${program.name}`}
                      className="mt-5 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-accent-soft px-5 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
                    >
                      {intro.see}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
