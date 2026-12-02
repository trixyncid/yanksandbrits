import { Reveal } from "@/components/motion/reveal";
import { ClosePanel, closePrimary, Flag, ScoreJourney } from "@/components/sections/story-parts";
import { StoryGrid } from "@/components/sections/story-grid";
import type { Bundle } from "@/content/types";
import type { Locale } from "@/i18n/routing";
import type { Story } from "@/lib/stories/schema";
import { localePath } from "@/lib/utils";
import { ArrowRight, BookOpen, CalendarDays, GraduationCap, ShieldCheck, UserRound } from "lucide-react";
import { PageHeader } from "@/components/layout/section";
import Image from "next/image";
import Link from "next/link";

/** One student's story: the quote, the journey in numbers, then the story itself. */
export function StoryDetailView({ locale, copy, story, others }: { locale: Locale; copy: Bundle; story: Story; others: Story[] }) {
  const consult = `${localePath(locale, "/contact")}#form`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: copy.footer.success, path: "/success-stories" },
    { name: story.studentName, path: `/success-stories/${story.slug}` },
  ];
  const facts = [
    story.program ? { icon: BookOpen, label: "Program", value: story.program.name, href: localePath(locale, `/programs/${story.program.slug}`) } : null,
    story.destination ? { icon: GraduationCap, label: "Destination", value: story.destination, flag: story.countryCode, sub: story.country } : null,
    story.intake ? { icon: CalendarDays, label: "Intake", value: story.intake } : null,
  ].filter((fact) => fact !== null);
  const more = others.slice(0, 3);

  return (
    <>
      {/* The quote is the page heading; the photo sits on the right. PageHeader also emits the breadcrumb JSON-LD. */}
      <PageHeader
        locale={locale}
        crumbs={crumbs}
        eyebrow={copy.footer.success}
        title={`“${story.headline}”`}
        aside={
          <div className="mx-auto w-full max-w-sm rounded-3xl border border-line bg-white p-2.5 shadow-[0_24px_60px_rgb(25_27_34/0.08)] lg:rotate-2">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand">
              {story.photo ? (
                <Image src={story.photo} alt={story.photoAlt} fill priority className="object-cover" sizes="(min-width: 768px) 24rem, 100vw" />
              ) : (
                <span className="grid size-full place-items-center text-muted/40" aria-hidden="true">
                  <UserRound className="size-20" />
                </span>
              )}
            </div>
          </div>
        }
      >
        <p className="mt-8 inline-flex flex-wrap items-center gap-x-2 rounded-full border border-line bg-white px-4 py-2 text-base">
          <span className="font-semibold">{story.studentName}</span>
          {story.program ? <span className="text-muted">· {story.program.name}</span> : null}
          {story.countryCode ? (
            <span className="text-muted">
              · <Flag code={story.countryCode} /> {story.country}
            </span>
          ) : null}
        </p>
      </PageHeader>

      {/* The journey in numbers. */}
      {facts.length || story.scoreBefore ? (
        <section className="bg-white px-5 pt-14 md:px-8 md:pt-20">
          {/* One row on wide screens however many facts there are; the score takes a double column. */}
          <Reveal className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-3xl border border-line bg-surface sm:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
            {story.scoreBefore ? (
              <div className="border-b border-line px-5 py-6 sm:col-span-2 md:px-8 lg:col-span-2 lg:border-r lg:border-b-0">
                <ScoreJourney label={story.scoreLabel} before={story.scoreBefore} after={story.scoreAfter} gain={story.scoreGain} />
              </div>
            ) : null}
            {facts.map((fact) => {
              const Icon = fact.icon;
              const value = (
                <span className="mt-1 flex items-center gap-2 font-display text-xl text-ink">
                  {"flag" in fact ? <Flag code={fact.flag ?? null} /> : null}
                  {fact.value}
                </span>
              );
              return (
                <div key={fact.label} className="flex gap-3 border-b border-line px-5 py-6 last:border-b-0 md:px-8 lg:border-b-0 lg:not-last:border-r">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-brand shadow-sm">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">{fact.label}</p>
                    {"href" in fact && fact.href ? (
                      <Link href={fact.href} className="hover:text-brand">
                        {value}
                      </Link>
                    ) : (
                      value
                    )}
                    {"sub" in fact && fact.sub ? <p className="text-sm text-muted">{fact.sub}</p> : null}
                  </div>
                </div>
              );
            })}
          </Reveal>
        </section>
      ) : null}

      <article className="bg-white px-5 pt-14 md:px-8 md:pt-20">
        <div className="article-prose mx-auto w-full max-w-[42rem] md:text-lg">
          {story.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        <p className="mx-auto mt-10 flex w-full max-w-[42rem] items-center gap-2 border-t border-line pt-6 text-sm text-muted">
          <ShieldCheck className="size-4 shrink-0 text-brand" aria-hidden="true" />
          Shared with {story.studentName}&apos;s written consent.
        </p>
      </article>

      {more.length ? (
        <section className="bg-white" aria-labelledby="more-heading">
          <div className="mx-auto w-full max-w-6xl px-5 pt-20 md:px-8 md:pt-28">
            <h2 id="more-heading" className="text-center text-[clamp(2rem,1.2rem+2.4vw,3.5rem)] leading-[1.05]">
              More stories
            </h2>
            <StoryGrid stories={more} hrefFor={Object.fromEntries(more.map((item) => [item.slug, localePath(locale, `/success-stories/${item.slug}`)]))} />
          </div>
        </section>
      ) : null}

      <ClosePanel
        title={copy.successPage.nextTitle}
        body={copy.successPage.nextBody}
        promises={copy.contact.promises}
        actions={
          <Link href={consult} className={closePrimary}>
            {copy.nav.cta}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      />
    </>
  );
}
