import { FaqList } from "@/components/layout/faq-list";
import { WhatsappIcon } from "@/components/layout/social-icons";
import { WhatsappButton } from "@/components/layout/trackers";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { JsonLd } from "@/components/seo/json-ld";
import type { Bundle } from "@/content/types";
import type { Faq } from "@/lib/faqs/schema";
import type { Locale } from "@/i18n/routing";
import { messageFor, whatsappHref } from "@/lib/content";
import type { Program } from "@/lib/programs/types";
import { localePath } from "@/lib/utils";
import { ArrowRight, Check } from "lucide-react";
import { Eyebrow, Lead, PageHeader, SectionIntro, SectionTitle } from "@/components/layout/section";
import { ClosingPanel, StepCards, pill } from "@/components/sections/programs-view";
import Image from "next/image";
import Link from "next/link";

type Props = {
  locale: Locale;
  copy: Bundle;
  program: Program;
  others: Program[];
  faqs: Faq[];
  companyName: string;
};

const formatNames = {
  en: { online: "Online", offline: "In person in Medan", hybrid: "Online or in person" },
} as const;

function labelsFor(locale: Locale, program: Program) {
  return {
    home: "Home",
    duration: "Duration",
    format: "Format",
    level: "Level",
    schedule: "Schedule",
    atAGlance: "At a glance",
    forWho: "Who it's for",
    unsure: "Not sure it fits?",
    unsureBody: "Share your target and timeline. A counsellor will suggest the right program and starting level.",
    outcomes: "What you will work on",
    outcomesBody: "Each session has a clear purpose, and progress is checked against your own target.",
    path: "Learning path",
    pathTitle: "From first assessment to test-ready.",
    pathBody: "Module order is tuned after the first assessment. Your counsellor shifts the focus if one area falls behind.",
    modules: (count: number) => `${count} ${count === 1 ? "module" : "modules"}`,
    startTitle: "Start with a free assessment",
    startBody: "We check your level first, then suggest a timetable.",
    loopEyebrow: "Counsellor-led",
    consultEyebrow: "Free consultation",
    consultTitle: `Your ${program.name} study plan`,
    consultBody: "One session with a counsellor. No charge and no obligation.",
    consultIncludes: "What you get",
    consultItems: ["A starting-level check", "A realistic score or campus target", "A suggested timetable and format", "Clear next steps"],
    faq: "Questions about this program",
    faqBody: "Not answered here? Ask the team directly.",
    others: "Other programs",
    othersTitle: "Looking for a different path?",
    allPrograms: "All programs",
    ready: `Ready to start ${program.name}?`,
    readyBody: "Tell us your score or campus target. The first consultation is free, with no obligation.",
    promises: ["Free first consultation", "Counsellor tracks progress", formatNames.en[program.format]],
  };
}

export function ProgramDetailView({ locale, copy, program, others, faqs, companyName }: Props) {
  const labels = labelsFor(locale, program);
  const consult = `${localePath(locale, "/contact")}#form`;
  const wa = whatsappHref(messageFor(copy.whatsapp.programText, { program: program.name, page: program.name }));
  const crumbs = [
    { name: labels.home, path: "/" },
    { name: copy.nav.programs, path: "/programs" },
    { name: program.name, path: `/programs/${program.slug}` },
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Course",
          name: program.name,
          description: program.summary,
          inLanguage: locale,
          provider: { "@type": "EducationalOrganization", name: companyName },
          ...(program.syllabus.length ? { syllabusSections: program.syllabus.map((item) => ({ "@type": "Syllabus", name: item.title })) } : {}),
        }}
      />

      <PageHeader
        locale={locale}
        crumbs={crumbs}
        image={{ src: program.image, alt: program.imageAlt }}
        eyebrow={program.tag ? `${program.name} · ${program.tag}` : program.name}
        title={program.headline}
        body={program.summary}
        actions={
          <>
            <Link href={consult} className={pill.light}>
              {copy.nav.cta}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <WhatsappButton href={wa} fallbackHref={consult} label={copy.programsIntro.ask} page={program.slug} program={program.slug} className={pill.ghost}>
              <WhatsappIcon className="size-4" />
              {copy.programsIntro.ask}
            </WhatsappButton>
          </>
        }
      >
        <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85">
          {labels.promises.map((item) => (
            <li key={item} className="inline-flex items-center gap-1.5">
              <Check className="size-4" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </PageHeader>

      {/* Who it's for + outcomes, beside an at-a-glance card of the program's real facts. */}
      <section className="bg-white">
        <div className="mx-auto grid w-full max-w-6xl items-start gap-12 px-5 py-20 md:px-8 md:py-28 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <Reveal>
            <Eyebrow>{labels.forWho}</Eyebrow>
            <SectionTitle className="max-w-[22ch] text-[clamp(1.75rem,1.1rem+1.6vw,2.5rem)] leading-[1.12]">{program.targetAudience}</SectionTitle>
            <Lead>{labels.outcomesBody}</Lead>
            <p className="mt-9 text-xs font-semibold tracking-[0.08em] text-ink uppercase">{labels.outcomes}</p>
            <Stagger as="ul" className="mt-4 grid gap-3">
              {program.outcomes.map((item) => (
                <StaggerItem key={item} as="li" className="flex items-start gap-3 text-[1.05rem] leading-7 text-ink">
                  <span className="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-brand text-white">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  {item}
                </StaggerItem>
              ))}
            </Stagger>
            <div className="mt-10 rounded-2xl bg-accent-soft/70 p-5">
              <p className="font-semibold text-ink">{labels.unsure}</p>
              <p className="mt-1 text-[0.95rem] leading-6 text-muted">{labels.unsureBody}</p>
              <Link href={consult} className={`${pill.soft} mt-4 bg-white`}>
                {copy.nav.cta}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="overflow-hidden rounded-3xl border border-line bg-white shadow-[0_24px_60px_rgb(25_27_34/0.08)] lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <div className="relative aspect-[16/10] bg-sand">
              <Image src={program.image} alt="" fill className="object-cover" sizes="(min-width: 1024px) 420px, 100vw" />
              {program.tag ? <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand shadow-sm">{program.tag}</span> : null}
            </div>
            <div className="p-6">
              <p className="font-display text-xl text-ink">{labels.atAGlance}</p>
              <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line text-sm [&>*:last-child:nth-child(odd)]:col-span-2">
                {[
                  { label: labels.duration, value: program.duration },
                  { label: labels.path, value: program.syllabus.length ? labels.modules(program.syllabus.length) : "" },
                  { label: labels.level, value: program.level },
                  { label: labels.format, value: formatNames.en[program.format] },
                ]
                  .filter((fact) => fact.value)
                  .map((fact) => (
                    <div key={fact.label} className="bg-white p-4">
                      <dt className="text-muted">{fact.label}</dt>
                      <dd className="mt-1 font-semibold text-ink">{fact.value}</dd>
                    </div>
                  ))}
              </dl>
              {program.schedule ? (
                <p className="mt-4 text-sm leading-6 text-muted">
                  <span className="font-semibold text-ink">{labels.schedule}: </span>
                  {program.schedule}
                </p>
              ) : null}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Syllabus as a learning path */}
      {program.syllabus.length ? (
        <section className="relative isolate bg-accent-soft/60">
          <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
          <div className="mx-auto w-full max-w-5xl px-5 py-20 md:px-8 md:py-28">
            <Reveal>
              <SectionIntro center eyebrow={labels.path} title={labels.pathTitle} body={labels.pathBody} />
            </Reveal>
            <Stagger as="ol" className="mt-14 grid gap-4 md:grid-cols-2">
              {program.syllabus.map((module, index) => (
                <StaggerItem key={`${module.title}-${index}`} as="li" className="flex gap-4 rounded-3xl border border-line bg-white p-6">
                  <span className="h-fit rounded-full border border-line px-2.5 py-0.5 text-xs font-semibold text-muted tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-display text-lg text-ink">{module.title}</h3>
                    {module.body ? <p className="mt-1.5 text-[0.95rem] leading-6 text-muted">{module.body}</p> : null}
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal className="mt-10 flex flex-col items-center text-center">
              <p className="font-semibold text-ink">{labels.startTitle}</p>
              <p className="mt-1 text-[0.95rem] text-muted">{labels.startBody}</p>
              <Link href={consult} className={`${pill.primary} mt-5`}>
                {copy.nav.cta}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* Counsellor loop */}
      <section className="bg-surface">
        <div className="mx-auto w-full max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <Reveal>
            <SectionIntro center eyebrow={labels.loopEyebrow} title={copy.counsellor.title} body={copy.counsellor.body} />
          </Reveal>
          <StepCards steps={copy.counsellor.steps} />
        </div>
      </section>

      {/* Free consultation + FAQ */}
      <section className="bg-white">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-20 md:px-8 md:py-28 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <Reveal className="h-fit rounded-3xl bg-header p-7 text-white shadow-[0_30px_60px_rgb(25_27_34/0.25)] md:p-9 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <Eyebrow light>{labels.consultEyebrow}</Eyebrow>
            <p className="mt-3 font-display text-[clamp(1.6rem,1.2rem+1vw,2.1rem)] leading-tight">{labels.consultTitle}</p>
            <p className="mt-3 text-[0.95rem] leading-6 text-white/75">{labels.consultBody}</p>
            <p className="mt-7 text-xs font-semibold tracking-[0.08em] text-white/60 uppercase">{labels.consultIncludes}</p>
            <ul className="mt-4 space-y-3">
              {labels.consultItems.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-[0.95rem] text-white/90">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white/15">
                    <Check className="size-3" aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <Link href={consult} className="mt-8 flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 font-semibold text-white transition-colors hover:bg-white hover:text-brand">
              {copy.nav.cta}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <p className="mt-3 text-center text-xs text-white/60">{copy.contact.promises[1]}</p>
          </Reveal>

          <div>
            <Reveal>
              <Eyebrow>{copy.faqIntro.eyebrow}</Eyebrow>
              <SectionTitle className="max-w-[20ch] text-[clamp(1.75rem,1.1rem+1.6vw,2.5rem)] leading-[1.12]">{labels.faq}</SectionTitle>
              <Lead className="text-base">{labels.faqBody}</Lead>
            </Reveal>
            <Reveal delay={0.08} className="mt-8">
              {faqs.length ? (
                <FaqList items={faqs} />
              ) : (
                <p className="rounded-2xl border border-line bg-surface p-6 text-muted">Ask the team about {program.name}: schedules, levels, and what the first weeks look like.</p>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Other programs as info cards: tag, name, summary, and two real facts. */}
      {others.length ? (
        <section className="bg-surface">
          <div className="mx-auto w-full max-w-6xl px-5 py-20 md:px-8 md:py-28">
            <Reveal>
              <SectionIntro
                center
                eyebrow={labels.others}
                title={labels.othersTitle}
                aside={
                  <Link href={localePath(locale, "/programs")} className={pill.soft}>
                    {labels.allPrograms}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                }
              />
            </Reveal>
            <Stagger as="ul" className="mt-14 grid gap-5 md:grid-cols-3">
              {others.slice(0, 3).map((other) => (
                <StaggerItem key={other.slug} as="li" className="h-full">
                  <Link
                    href={localePath(locale, `/programs/${other.slug}`)}
                    className="group flex h-full flex-col rounded-3xl border border-line bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-[0_24px_50px_rgb(37_60_161/0.12)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-2xl bg-sand">
                        <Image src={other.image} alt="" fill className="object-cover" sizes="48px" />
                      </span>
                      {other.tag ? <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-brand">{other.tag}</span> : null}
                    </div>
                    <h3 className="mt-5 font-display text-xl text-ink group-hover:text-brand">{other.name}</h3>
                    <p className="mt-2 mb-6 line-clamp-3 text-[0.95rem] leading-6 text-muted">{other.summary}</p>
                    <dl className="mt-auto grid grid-cols-2 gap-4 border-t border-line pt-4 text-sm">
                      {other.duration ? (
                        <div>
                          <dd className="font-semibold text-ink">{other.duration}</dd>
                          <dt className="text-muted">{labels.duration}</dt>
                        </div>
                      ) : null}
                      <div>
                        <dd className="font-semibold text-ink">{formatNames.en[other.format]}</dd>
                        <dt className="text-muted">{labels.format}</dt>
                      </div>
                    </dl>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      <ClosingPanel
        title={labels.ready}
        body={labels.readyBody}
        promises={copy.contact.promises}
        actions={
          <>
            <Link href={consult} className={pill.light}>
              {copy.nav.cta}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <WhatsappButton href={wa} fallbackHref={consult} label={copy.programsIntro.ask} page={program.slug} program={program.slug} className={pill.ghost}>
              <WhatsappIcon className="size-4" />
              {copy.programsIntro.ask}
            </WhatsappButton>
          </>
        }
      />
    </>
  );
}
