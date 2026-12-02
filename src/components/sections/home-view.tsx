import { Eyebrow, Lead, SectionIntro, SectionTitle } from "@/components/layout/section";
import { CountUp } from "@/components/motion/count-up";
import { Reveal } from "@/components/motion/reveal";
import type { Bundle } from "@/content/types";
import type { Locale } from "@/i18n/routing";
import { localePath } from "@/lib/utils";
import { Hero } from "@/components/sections/hero";
import { ArticlesShowcase } from "@/components/sections/articles-showcase";
import { JourneyShowcase } from "@/components/sections/journey-showcase";
import { ProgramsShowcase } from "@/components/sections/programs-showcase";
import type { ArticleSummary } from "@/lib/articles";
import { expoDateLabel } from "@/lib/expos/format";
import type { Expo } from "@/lib/expos/schema";
import type { HomeContent } from "@/lib/home/schema";
import type { Program } from "@/lib/programs/types";
import type { Testimonial } from "@/lib/testimonials/schema";
import type { SponsorAd } from "@/lib/sponsors/select";
import { TestimonialsShowcase } from "@/components/sections/testimonials-showcase";
import { WhatsappIcon } from "@/components/layout/social-icons";
import { WhatsappButton } from "@/components/layout/trackers";
import { getSettings, messageFor, whatsappHref } from "@/lib/content";
import { ArrowRight, BookOpen, CalendarDays, Check, Globe, Lock, MapPin, Plane, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

// Study abroad is hidden from the home page for now. Set to true to bring back its card under the
// banner and the universities section.
const showStudyAbroad = false;

const trustIcons = [Check, ShieldCheck, Lock];

/**
 * The home page. Every word, photo, and figure comes from the CMS: the Homepage editor (`home`),
 * Programs, Testimonials, Articles, and Ads. `copy` only supplies interface labels such as
 * "Next slide". A section with nothing in the CMS is left out rather than filled with samples.
 */
export function HomeView({
  locale,
  copy,
  home,
  programs,
  testimonials,
  articles,
  nextExpo,
  heroAds,
  hidden,
}: {
  locale: Locale;
  copy: Bundle;
  home: HomeContent;
  programs: Program[];
  testimonials: Testimonial[];
  articles: ArticleSummary[];
  /** The soonest dated expo from the CMS, shown on the Expo card. */
  nextExpo: Expo | null;
  heroAds: SponsorAd[];
  /** CMS pages with nothing published; their preview cards are left out. */
  hidden: Set<string>;
}) {
  const consult = `${localePath(locale, "/contact")}#form`;
  const { hero, features, why, figures, previews, promises, about, services, close } = home;
  const previewKeys = (["expo"] as const).filter((key) => !hidden.has(`/${key}`));
  const quickCards = [
    { ...features.programs, href: localePath(locale, "/programs"), icon: BookOpen, highlight: false },
    ...(showStudyAbroad ? [{ ...features.studyAbroad, href: localePath(locale, "/study-abroad"), icon: Globe, highlight: true }] : []),
  ];
  const pageWa = whatsappHref(messageFor(copy.whatsapp.pageText, { page: "Home" }));
  const company = getSettings().companyName;
  // The card's bottom row: checked figures when an editor has entered them, otherwise the highlights, otherwise the promises.
  const facts = figures.items.length
    ? figures.items.slice(0, 3).map((item) => ({ label: item.label, value: <CountUp value={item.value} /> }))
    : (why.highlights.length ? why.highlights : promises).slice(0, 3).map((label) => ({ label, value: null }));

  return (
    <>
      <Hero
        ads={heroAds}
        sponsoredLabel={copy.ads.sponsored}
        previousLabel={copy.hero.previous}
        nextLabel={copy.hero.next}
        pauseLabel={copy.hero.pause}
        playLabel={copy.hero.play}
        slideLabel={copy.hero.slide}
        badge={hero.eyebrow || undefined}
        secondary={
          <WhatsappButton
            href={pageWa}
            fallbackHref={consult}
            label={copy.whatsapp.float}
            page="home-hero"
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/50 px-7 text-base font-semibold text-white transition-colors hover:bg-white/10"
          >
            <WhatsappIcon className="size-4" />
            {copy.whatsapp.float}
          </WhatsappButton>
        }
        // The site keeps one slide; the carousel's other spots are sold as hero banners.
        slides={[
          {
            title: hero.title,
            highlight: hero.highlight || undefined,
            body: hero.body,
            cta: hero.cta,
            href: consult,
            image: hero.image,
            alt: hero.imageAlt,
            position: "62% center",
            promises: promises.slice(0, 2),
          },
        ]}
      />

      {/* Quick routes. A lone Programs card would repeat the next section, so one card shows nothing. */}
      {quickCards.length > 1 ? (
        <div className="bg-white">
          <ul className="mx-auto grid w-full max-w-6xl gap-5 px-5 pt-16 sm:grid-cols-2 md:px-8">
            {quickCards.map((card) => {
              const Icon = card.icon;
              return (
                <li key={card.title}>
                  <Link href={card.href} className="group flex h-full gap-4 rounded-3xl border border-line bg-white p-6 transition-colors hover:border-brand/30">
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-brand">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block font-display text-lg text-ink group-hover:text-brand">{card.title}</span>
                      <span className="mt-1 block text-[0.95rem] leading-6 text-muted">{card.body}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {/* 1. About — who we are, the journey in one picture, and the consultation offer right beside it. */}
      <section className="bg-white">
        <div className="mx-auto w-full max-w-5xl px-5 py-20 md:px-8 md:py-28">
          <Reveal>
            <SectionIntro center eyebrow={why.eyebrow} title={why.title} body={why.body} />
          </Reveal>

          <Reveal className="mt-14 grid items-center gap-6 lg:grid-cols-[1.55fr_1fr] lg:gap-0">
            <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-[0_24px_60px_rgb(25_27_34/0.08)]">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-accent-soft/70 px-6 py-4 lg:pr-12">
                <p className="font-display text-lg text-ink">{company}</p>
                {hero.eyebrow ? (
                  <p className="inline-flex items-center gap-1.5 text-sm text-muted">
                    <MapPin className="size-4 text-brand" aria-hidden="true" />
                    {hero.eyebrow}
                  </p>
                ) : null}
              </div>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-6 py-10 text-center sm:gap-6 lg:pr-12">
                <div>
                  <p className="font-display text-3xl text-ink uppercase sm:text-4xl">{about.from}</p>
                  <p className="mt-1 text-xs text-muted sm:text-sm">{about.fromLabel}</p>
                </div>
                <div className="flex flex-col items-center">
                  <span className="relative flex w-20 items-center justify-center sm:w-36">
                    <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-brand/40" aria-hidden="true" />
                    <span className="relative grid size-11 place-items-center rounded-full bg-brand text-white shadow-[0_8px_20px_rgb(37_60_161/0.35)]">
                      <Plane className="size-5" aria-hidden="true" />
                    </span>
                  </span>
                  <p className="mt-2 hidden text-xs text-muted sm:block">{about.via}</p>
                </div>
                <div>
                  <p className="font-display text-3xl text-ink uppercase sm:text-4xl">{about.to}</p>
                  <p className="mt-1 text-xs text-muted sm:text-sm">{about.toLabel}</p>
                </div>
              </div>
              <dl className={`grid border-t border-line lg:pr-8 ${facts.length === 3 ? "sm:grid-cols-3" : facts.length === 2 ? "sm:grid-cols-2" : ""}`}>
                {facts.map((fact, index) => (
                  <div key={fact.label} className={`flex flex-col-reverse gap-1 px-6 py-5 ${index > 0 ? "border-t border-line sm:border-t-0 sm:border-l" : ""}`}>
                    <dt className="text-sm text-muted">{fact.value ? fact.label : null}</dt>
                    <dd className="flex items-center gap-2 font-semibold text-ink">
                      {fact.value ? <span className="font-display text-2xl">{fact.value}</span> : <Check className="size-4 shrink-0 text-brand" aria-hidden="true" />}
                      {fact.value ? null : fact.label}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* The offer card overlaps the journey card on wide screens, tilted like a note pinned to it. */}
            <div className="relative z-10 rounded-3xl bg-header p-7 text-white shadow-[0_30px_60px_rgb(25_27_34/0.3)] lg:-ml-8 lg:rotate-2">
              <p className="font-display text-xl">{about.bookTitle}</p>
              <ul className="mt-5 space-y-3 text-[0.95rem] text-white/85">
                {about.bookChecks.map((check, index) => (
                  <li key={index} className="flex items-center gap-2.5">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white/15">
                      <Check className="size-3" aria-hidden="true" />
                    </span>
                    {check}
                  </li>
                ))}
              </ul>
              <Link href={consult} className="mt-7 flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 font-semibold text-white transition-colors hover:bg-white hover:text-brand">
                {about.bookCta}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              {promises[1] ? <p className="mt-3 text-center text-xs text-white/60">{promises[1]}</p> : null}
            </div>
          </Reveal>

          {about.steps.length ? (
            <Reveal className={`mt-14 grid gap-8 sm:gap-0 ${about.steps.length === 3 ? "sm:grid-cols-3" : about.steps.length === 2 ? "sm:grid-cols-2" : ""}`}>
              {about.steps.map((step, index) => (
                <div key={index} className={index > 0 ? "sm:border-l sm:border-line sm:pl-8" : "sm:pr-8"}>
                  <p className="text-sm font-bold tracking-[0.04em] text-ink uppercase">{step.heading}</p>
                  <p className="mt-2 text-[0.95rem] leading-6 text-muted">{step.body}</p>
                </div>
              ))}
            </Reveal>
          ) : null}
        </div>
      </section>

      {/* 2. Offer — the programs as service cards */}
      {programs.length ? <ProgramsShowcase locale={locale} intro={home.programs} programs={programs} /> : null}

      {/* 3. Who it's for — what the team handles, beside a photo. */}
      <section className="bg-surface">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-20 md:px-8 md:py-28 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <Eyebrow>{services.eyebrow}</Eyebrow>
            <SectionTitle className="max-w-[16ch]">{services.title}</SectionTitle>
            <Lead>{services.body}</Lead>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {services.items.map((item, index) => (
                <li key={index} className="flex gap-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand text-white">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-semibold text-ink">{item.heading}</span>
                    <span className="block text-sm leading-6 text-muted">{item.body}</span>
                  </span>
                </li>
              ))}
            </ul>
            <Link href={consult} className="mt-9 inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-7 font-semibold text-white transition-colors hover:bg-brand-deep">
              {why.cta}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Reveal>
          <Reveal delay={0.1} className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-sand">
              <Image src={why.imageMain || "/images/study.jpg"} alt="" fill className="object-cover" sizes="(min-width: 1024px) 560px, 100vw" />
            </div>
            {why.badgeValue && why.badgeLabel ? (
              <p className="absolute -bottom-5 left-5 rounded-2xl border border-line bg-white px-5 py-4 shadow-[0_16px_40px_rgb(25_27_34/0.12)]">
                <span className="block font-display text-3xl leading-none text-brand">{why.badgeValue}</span>
                <span className="mt-1.5 block text-sm text-muted">{why.badgeLabel}</span>
              </p>
            ) : null}
          </Reveal>
        </div>
      </section>

      {/* 4. Process — reduce uncertainty, CTA mid-funnel */}
      <JourneyShowcase locale={locale} journey={home.journey} href={consult} />

      {/* 5. Social proof — peers who already started */}
      {testimonials.length ? <TestimonialsShowcase intro={{ ...home.testimonials, previous: copy.testimonialsIntro.previous, next: copy.testimonialsIntro.next }} items={testimonials} /> : null}

      {/* 6. Next actions — events */}
      {previewKeys.map((key) => {
        const block = previews[key];
        return (
          <section key={key} className="bg-surface">
            <Reveal className="mx-auto w-full max-w-6xl px-5 pb-20 md:px-8 md:pb-28">
              <div className={`grid overflow-hidden rounded-3xl border border-line bg-white ${block.image ? "md:grid-cols-2" : ""}`}>
                {block.image ? (
                  <div className="relative min-h-64 bg-sand">
                    <Image src={block.image} alt="" fill className="object-cover" sizes="(min-width: 768px) 50vw, 100vw" />
                  </div>
                ) : null}
                <div className="p-7 md:p-10">
                  <Eyebrow>{copy.nav.expo}</Eyebrow>
                  <h2 className="mt-3 text-3xl leading-tight">{block.title}</h2>
                  <p className="mt-3 text-muted">{block.body}</p>
                  {nextExpo ? (
                    <Link href={localePath(locale, `/expo#${nextExpo.slug}`)} className="group mt-6 flex items-start gap-3 rounded-2xl bg-accent-soft p-4">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-white">
                        <CalendarDays className="size-5" aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block font-semibold text-ink group-hover:text-brand">{nextExpo.name}</span>
                        <span className="block text-sm text-muted">
                          <time dateTime={nextExpo.startsAt!}>{expoDateLabel(nextExpo)}</time>
                          {nextExpo.venue || nextExpo.city ? ` · ${[nextExpo.venue, nextExpo.city].filter(Boolean).join(", ")}` : ""}
                        </span>
                      </span>
                    </Link>
                  ) : null}
                  <Link href={localePath(locale, "/expo")} className="mt-6 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand">
                    {block.link}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </section>
        );
      })}

      {/* 7. Nurture — lowest-intent content last */}
      {articles.length ? <ArticlesShowcase locale={locale} intro={home.articles} articles={articles} /> : null}

      {/* 8. Close — every scroll ends on the one action that matters. */}
      <section className="bg-white px-5 pb-20 md:px-8 md:pb-28">
        <Reveal className="relative isolate mx-auto w-full max-w-6xl overflow-hidden rounded-[2rem] bg-brand-deep px-6 py-14 text-white md:px-14 md:py-20">
          <div className="bg-grid-light pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-24 -bottom-40 -z-10 size-[30rem] rounded-full bg-[radial-gradient(closest-side,rgb(37_60_161/0.9),transparent)]" aria-hidden="true" />
          <div className="max-w-2xl">
            <h2 className="max-w-[18ch] text-[clamp(2rem,1.2rem+2.6vw,3.5rem)] leading-[1.05] text-balance">{close.title}</h2>
            <p className="mt-5 max-w-[48ch] text-lg leading-8 text-white/80">{close.body}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href={consult} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-7 text-base font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white hover:text-brand">
                {copy.nav.cta}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <WhatsappButton
                href={pageWa}
                fallbackHref={consult}
                label={copy.whatsapp.float}
                page="home-close"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/40 px-7 text-base font-semibold text-white transition-colors hover:bg-white/10"
              >
                <WhatsappIcon className="size-4" />
                {copy.whatsapp.float}
              </WhatsappButton>
            </div>
          </div>
          <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-6 text-sm text-white/80">
            {promises.map((promise, index) => {
              const Icon = trustIcons[index % trustIcons.length];
              return (
                <li key={index} className="inline-flex items-center gap-2">
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  {promise}
                </li>
              );
            })}
          </ul>
        </Reveal>
      </section>
    </>
  );
}
