import { Reveal } from "@/components/motion/reveal";
import { ClosePanel, closePrimary, Flag, ScoreJourney } from "@/components/sections/story-parts";
import { StoryGrid } from "@/components/sections/story-grid";
import type { Bundle } from "@/content/types";
import type { Locale } from "@/i18n/routing";
import type { Story } from "@/lib/stories/schema";
import { localePath } from "@/lib/utils";
import { ArrowRight, UserRound } from "lucide-react";
import { PageHeader } from "@/components/layout/section";
import Image from "next/image";
import Link from "next/link";

/** The Student stories page. Every story comes from the CMS and was published with recorded consent. */
export function StoriesView({ locale, copy, stories }: { locale: Locale; copy: Bundle; stories: Story[] }) {
  const page = copy.successPage;
  const consult = `${localePath(locale, "/contact")}#form`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: copy.footer.success, path: "/success-stories" },
  ];
  const href = (slug: string) => localePath(locale, `/success-stories/${slug}`);
  const featured = stories.find((story) => story.featured) ?? null;
  const rest = featured ? stories.filter((story) => story !== featured) : stories;
  const countries = new Set(stories.map((story) => story.country).filter(Boolean)).size;
  const programs = new Set(stories.map((story) => story.program?.slug).filter(Boolean)).size;
  const empty = stories.length === 0;
  const stats = [
    { value: stories.length, label: stories.length === 1 ? "story" : "stories" },
    ...(countries ? [{ value: countries, label: countries === 1 ? "country" : "countries" }] : []),
    ...(programs ? [{ value: programs, label: programs === 1 ? "program" : "programs" }] : []),
  ];

  return (
    <>
      {/* With stories, the totals sit beside the title; without, the promises do. */}
      <PageHeader
        locale={locale}
        crumbs={crumbs}
        eyebrow={page.eyebrow}
        title={empty ? page.emptyTitle : page.title}
        body={empty ? page.emptyBody : page.body}
        aside={
          empty ? (
            <ol className="grid gap-3">
              {page.promises.map((promise, index) => (
                <li key={promise.title} className="flex gap-4 rounded-3xl border border-line bg-white p-5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-sm font-semibold text-white tabular-nums">{index + 1}</span>
                  <span>
                    <span className="block font-semibold text-ink">{promise.title}</span>
                    <span className="mt-1 block text-sm leading-6 text-muted">{promise.body}</span>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <dl className="grid overflow-hidden rounded-3xl border border-line bg-white shadow-[0_24px_60px_rgb(25_27_34/0.08)]" style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}>
              {stats.map((stat, index) => (
                <div key={stat.label} className={`flex flex-col-reverse px-5 py-7 text-center ${index > 0 ? "border-l border-line" : ""}`}>
                  <dt className="mt-1 text-sm text-muted">{stat.label}</dt>
                  <dd className="font-display text-5xl leading-none text-brand tabular-nums">{stat.value}</dd>
                </div>
              ))}
            </dl>
          )
        }
      />

      {featured ? (
        <section className="bg-white" aria-labelledby="featured-heading">
          <Reveal className="mx-auto w-full max-w-6xl px-5 pt-16 md:px-8 md:pt-24">
           <div className="grid items-center gap-8 rounded-3xl border border-line bg-white p-2.5 md:grid-cols-[0.8fr_1.2fr] md:gap-12 md:pr-10">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand">
              {featured.photo ? (
                <Image src={featured.photo} alt={featured.photoAlt} fill priority className="object-cover" sizes="(min-width: 768px) 40vw, 100vw" />
              ) : (
                <span className="grid size-full place-items-center text-muted/40" aria-hidden="true">
                  <UserRound className="size-20" />
                </span>
              )}
            </div>
            <div>
              <span id="featured-heading" className="inline-flex rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold tracking-[0.08em] text-brand uppercase">
                Featured story
              </span>
              <blockquote className="mt-6 font-display text-[clamp(1.75rem,1.1rem+1.7vw,2.6rem)] leading-[1.2] text-ink">“{featured.headline}”</blockquote>
              <p className="mt-6 text-base">
                <span className="font-semibold">{featured.studentName}</span>
                {featured.program ? <span className="text-muted"> · {featured.program.name}</span> : null}
                {featured.countryCode ? (
                  <span className="text-muted">
                    {" "}
                    · <Flag code={featured.countryCode} /> {featured.country}
                  </span>
                ) : null}
              </p>
              {featured.scoreBefore || featured.destination ? (
                <div className="mt-8 grid gap-6 rounded-2xl bg-surface p-5 sm:grid-cols-2">
                  <ScoreJourney label={featured.scoreLabel} before={featured.scoreBefore} after={featured.scoreAfter} gain={featured.scoreGain} />
                  {featured.destination ? (
                    <div>
                      <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">Now heading to</p>
                      <p className="mt-2 font-display text-xl text-ink">{featured.destination}</p>
                      {featured.intake ? <p className="mt-1 text-sm text-muted">{featured.intake}</p> : null}
                    </div>
                  ) : null}
                </div>
              ) : null}
              <Link href={href(featured.slug)} className="mt-8 mb-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-7 text-base font-semibold text-white transition-colors hover:bg-brand-deep">
                Read {featured.studentName}&apos;s story
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
           </div>
          </Reveal>
        </section>
      ) : null}

      {rest.length ? (
        <section className="bg-white" aria-labelledby="all-stories-heading">
          <div className="mx-auto w-full max-w-6xl px-5 pt-16 md:px-8 md:pt-24">
            <Reveal>
              <h2 id="all-stories-heading" className="text-center text-[clamp(2rem,1.2rem+2.4vw,3.5rem)] leading-[1.05]">
                {featured ? "More stories" : "Their stories"}
              </h2>
            </Reveal>
            <StoryGrid stories={rest} hrefFor={Object.fromEntries(rest.map((story) => [story.slug, href(story.slug)]))} />
          </div>
        </section>
      ) : featured ? (
        <div className="bg-white pb-4" />
      ) : null}

      <ClosePanel
        title={page.nextTitle}
        body={page.nextBody}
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
