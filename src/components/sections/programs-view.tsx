import { PageHeader, SectionIntro } from "@/components/layout/section";
import { WhatsappButton } from "@/components/layout/trackers";
import { WhatsappIcon } from "@/components/layout/social-icons";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import type { Bundle } from "@/content/types";
import type { Program } from "@/lib/programs/types";
import type { Locale } from "@/i18n/routing";
import type { HomeContent } from "@/lib/home/schema";
import { messageFor, whatsappHref } from "@/lib/content";
import { cn, localePath } from "@/lib/utils";
import { ArrowRight, Check, Lock, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

const tilts = ["md:-rotate-3", "md:rotate-2", "md:-rotate-2", "md:rotate-3"];
const trustIcons = [Check, ShieldCheck, Lock];

/** Button classes shared by the program pages: solid on light, white on the photo banner and dark panel. */
export const pill = {
  primary: "inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-7 text-base font-semibold text-white transition-colors hover:bg-brand-deep",
  light: "inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 text-base font-semibold text-brand transition-colors hover:bg-accent-soft",
  ghost: "inline-flex min-h-12 items-center gap-2 rounded-full border border-white/50 px-7 text-base font-semibold text-white transition-colors hover:bg-white/10",
  soft: "inline-flex min-h-10 items-center gap-1.5 rounded-full bg-accent-soft px-5 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white",
};

/** The dark closing panel that ends every program page: title, body, actions, and the promises as a trust row. */
export function ClosingPanel({ title, body, actions, promises }: { title: ReactNode; body: ReactNode; actions: ReactNode; promises: string[] }) {
  return (
    <section className="bg-white px-5 py-20 md:px-8 md:py-28">
      <Reveal className="relative isolate mx-auto w-full max-w-6xl overflow-hidden rounded-[2rem] bg-brand-deep px-6 py-14 text-white md:px-14 md:py-20">
        <div className="bg-grid-light pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 -bottom-40 -z-10 size-[30rem] rounded-full bg-[radial-gradient(closest-side,rgb(37_60_161/0.9),transparent)]" aria-hidden="true" />
        <div className="max-w-2xl">
          <h2 className="max-w-[18ch] text-[clamp(2rem,1.2rem+2.6vw,3.5rem)] leading-[1.05] text-balance">{title}</h2>
          <p className="mt-5 max-w-[48ch] text-lg leading-8 text-white/80">{body}</p>
          <div className="mt-9 flex flex-wrap gap-3">{actions}</div>
        </div>
        <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-6 text-sm text-white/80">
          {promises.map((promise, index) => {
            const Icon = trustIcons[index % trustIcons.length];
            return (
              <li key={promise} className="inline-flex items-center gap-2">
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {promise}
              </li>
            );
          })}
        </ul>
      </Reveal>
    </section>
  );
}

/** Step cards ("Step · 01") joined by brand arrow circles on wide screens. */
export function StepCards({ steps }: { steps: { title: string; body: string }[] }) {
  const columns = steps.length >= 4 ? "lg:grid-cols-4" : steps.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";
  return (
    <Stagger as="ol" className={`mt-14 grid gap-5 sm:grid-cols-2 ${columns}`}>
      {steps.map((step, index) => (
        <StaggerItem key={step.title} as="li" className="relative flex flex-col rounded-3xl border border-line bg-white p-6">
          <p className="text-xs font-semibold tracking-[0.08em] text-brand uppercase">Step · {String(index + 1).padStart(2, "0")}</p>
          <h3 className="mt-3 font-display text-lg text-ink">{step.title}</h3>
          <p className="mt-2 text-[0.95rem] leading-6 text-muted">{step.body}</p>
          {/* Arrows only between cards on the same row. */}
          {index < steps.length - 1 && (index + 1) % 4 !== 0 ? (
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
  );
}

// `intro` is the CMS "Programs" heading (Homepage editor), so the program names in it stay editable.
export function ProgramsView({ locale, copy, programs, intro }: { locale: Locale; copy: Bundle; programs: Program[]; intro: HomeContent["programs"] }) {
  const consult = `${localePath(locale, "/contact")}#form`;
  const home = "Home";
  const crumbs = [
    { name: home, path: "/" },
    { name: copy.nav.programs, path: "/programs" },
  ];
  const labels = {
    paths: "Our programs",
    pathsTitle: "Find the path that fits the target.",
    outcomes: "What you work on",
    forWho: "Who it's for",
    duration: "Duration",
    format: "Format",
    next: "Ready to start?",
    nextBody: "Tell us your score target or campus goal. We will help pick a program and book a free consultation.",
  };

  return (
    <>
      <PageHeader
        locale={locale}
        crumbs={crumbs}
        image={{ src: "/images/study.jpg", position: "center" }}
        eyebrow={intro.eyebrow}
        title={intro.title}
        body={intro.body}
        actions={
          <>
            <Link href={consult} className={pill.light}>
              {copy.nav.cta}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <a href="#program-paths" className={pill.ghost}>
              {labels.paths}
            </a>
          </>
        }
      />

      <section id="program-paths" className="relative isolate scroll-mt-[var(--header-h)] bg-accent-soft/60">
        <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="mx-auto w-full max-w-5xl px-5 py-20 md:px-8 md:py-28">
          <Reveal>
            <SectionIntro center eyebrow={`${labels.paths} · ${programs.length}`} title={labels.pathsTitle} />
          </Reveal>

          <Stagger as="ol" className="mt-14 grid gap-5">
            {programs.map((program, index) => {
              const title = program.name;
              const detail = localePath(locale, `/programs/${program.slug}`);
              return (
                <StaggerItem key={program.slug} as="li">
                  <article className="group grid gap-7 rounded-3xl border border-line bg-white p-5 transition-shadow duration-300 hover:shadow-[0_24px_50px_rgb(37_60_161/0.12)] md:grid-cols-[1fr_1.25fr] md:gap-10 md:p-8">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full border border-line px-2.5 py-0.5 text-xs font-semibold text-muted tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                        {program.tag ? <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-brand">{program.tag}</span> : null}
                      </div>
                      <h2 className="mt-4 font-display text-[clamp(1.6rem,1.2rem+1.2vw,2.25rem)] leading-tight">
                        <Link href={detail} className="hover:text-brand">
                          {title}
                        </Link>
                      </h2>
                      <Link
                        href={detail}
                        tabIndex={-1}
                        aria-hidden="true"
                        className={cn(
                          "relative mt-6 block aspect-[16/10] overflow-hidden rounded-2xl bg-sand shadow-[0_18px_40px_rgb(25_27_34/0.14)] transition-transform duration-500 group-hover:rotate-0",
                          tilts[index % tilts.length],
                        )}
                      >
                        <Image src={program.image} alt="" fill className="object-cover" sizes="(min-width: 768px) 400px, 100vw" />
                      </Link>
                    </div>

                    <div className="flex min-w-0 flex-col">
                      <p className="text-[1.05rem] leading-7 text-muted">{program.summary}</p>

                      {program.outcomes.length ? (
                        <>
                          <p className="mt-6 text-xs font-semibold tracking-[0.08em] text-ink uppercase">{labels.outcomes}</p>
                          <ul className="mt-3 grid gap-2.5">
                            {program.outcomes.map((item) => (
                              <li key={item} className="flex items-start gap-2.5 text-[0.95rem] leading-6 text-ink">
                                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand text-white">
                                  <Check className="size-3" aria-hidden="true" />
                                </span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </>
                      ) : null}

                      <dl className="mt-6 grid gap-4 rounded-2xl bg-surface p-4 text-sm sm:grid-cols-2 sm:[&>*:last-child:nth-child(even)]:col-span-2">
                        <div className="sm:col-span-2">
                          <dt className="text-muted">{labels.forWho}</dt>
                          <dd className="mt-0.5 font-semibold leading-6 text-ink">{program.targetAudience}</dd>
                        </div>
                        {program.duration ? (
                          <div>
                            <dt className="text-muted">{labels.duration}</dt>
                            <dd className="mt-0.5 font-semibold text-ink">{program.duration}</dd>
                          </div>
                        ) : null}
                        {program.formatLabel ? (
                          <div>
                            <dt className="text-muted">{labels.format}</dt>
                            <dd className="mt-0.5 font-semibold text-ink">{program.formatLabel.split(".")[0]}</dd>
                          </div>
                        ) : null}
                      </dl>

                      <div className="mt-6 flex flex-wrap gap-3">
                        <Link href={detail} className={pill.soft}>
                          {copy.programsIntro.see}
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                        <WhatsappButton
                          href={whatsappHref(messageFor(copy.whatsapp.programText, { program: program.name, page: program.name }))}
                          fallbackHref={consult}
                          label={copy.programsIntro.ask}
                          page="programs"
                          program={program.slug}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line px-5 text-sm font-semibold text-ink transition-colors hover:border-ink/25 hover:bg-surface"
                        >
                          <WhatsappIcon className="size-4 text-brand" />
                          {copy.programsIntro.ask}
                        </WhatsappButton>
                      </div>
                    </div>
                  </article>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>

      <section className="bg-surface">
        <div className="mx-auto w-full max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <Reveal>
            <SectionIntro center eyebrow={copy.counsellor.eyebrow} title={copy.counsellor.title} body={copy.counsellor.body} />
          </Reveal>
          <StepCards steps={copy.counsellor.steps.slice(0, 4)} />
          <Reveal className="mt-12 flex justify-center">
            <Link href={consult} className={pill.primary}>
              {copy.nav.cta}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      <ClosingPanel
        title={labels.next}
        body={labels.nextBody}
        promises={copy.contact.promises}
        actions={
          <>
            <Link href={consult} className={pill.light}>
              {copy.nav.cta}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link href={localePath(locale, "/contact")} className={pill.ghost}>
              {copy.nav.contact}
            </Link>
          </>
        }
      />
    </>
  );
}
