"use client";

import { track } from "@/lib/analytics/track";
import { isLive, type SponsorAd } from "@/lib/sponsors/select";
import { cn } from "@/lib/utils";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Pause, Play } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

/** Each slide stays 7 seconds before the carousel moves on (set by the indicator's animation class). */

export type HeroSlide = {
  /** Set on sponsored slides only. */
  sponsor?: { id: string; advertiser: string };
  title: string;
  highlight?: string;
  body: string;
  cta: string;
  href: string;
  image: string;
  alt: string;
  position: string;
  /** Short reassurances under the button, such as "Free, no obligation". */
  promises?: string[];
};

function MarkedTitle({ title, highlight }: { title: string; highlight?: string }) {
  if (!highlight) return title;
  const index = title.toLowerCase().indexOf(highlight.toLowerCase());
  if (index < 0) return title;
  const before = title.slice(0, index);
  const match = title.slice(index, index + highlight.length);
  const after = title.slice(index + highlight.length);

  return (
    <>
      {before}
      <span className="text-[var(--cms-blue-20)]">{match}</span>
      {after}
    </>
  );
}

function HeroTitle({ title, highlight }: { title: string; highlight?: string }) {
  const pause = title.indexOf(". ");
  if (pause < 0) return <MarkedTitle title={title} highlight={highlight} />;

  return (
    <>
      <span>{title.slice(0, pause + 1)}</span>{" "}
      <span>
        <MarkedTitle title={title.slice(pause + 2)} highlight={highlight} />
      </span>
    </>
  );
}

function SlideControls({
  className,
  previousLabel,
  nextLabel,
  onPrevious,
  onNext,
}: {
  className: string;
  previousLabel: string;
  nextLabel: string;
  onPrevious: () => void;
  onNext: () => void;
}) {
  return (
    <div className={className}>
      <button
        type="button"
        className="grid size-11 place-items-center rounded-full border border-white/40 text-white transition-colors hover:bg-white/10"
        aria-label={previousLabel}
        onClick={onPrevious}
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        className="grid size-11 place-items-center rounded-full border border-white/40 text-white transition-colors hover:bg-white/10"
        aria-label={nextLabel}
        onClick={onNext}
      >
        <ArrowRight className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/** One bar per slide. The active bar fills over the dwell time, and its end moves the carousel on. */
function Indicators({
  count,
  index,
  playing,
  autoplay,
  slideLabel,
  pauseLabel,
  playLabel,
  onSelect,
  onToggle,
  onDone,
}: {
  count: number;
  index: number;
  playing: boolean;
  autoplay: boolean;
  slideLabel: string;
  pauseLabel: string;
  playLabel: string;
  onSelect: (index: number) => void;
  onToggle: () => void;
  onDone: () => void;
}) {
  return (
    <div className="flex items-center gap-3">
      {autoplay ? (
        <button
          type="button"
          onClick={onToggle}
          aria-label={playing ? pauseLabel : playLabel}
          className="grid size-9 place-items-center rounded-full border border-white/40 text-white transition-colors hover:bg-white/10"
        >
          {playing ? <Pause className="size-3.5 fill-current" aria-hidden="true" /> : <Play className="size-3.5 translate-x-px fill-current" aria-hidden="true" />}
        </button>
      ) : null}
      <ol className="flex items-center gap-2">
        {Array.from({ length: count }, (_, slide) => (
          <li key={slide}>
            <button
              type="button"
              onClick={() => onSelect(slide)}
              aria-label={`${slideLabel} ${slide + 1}`}
              aria-current={slide === index ? "true" : undefined}
              className="group grid h-9 place-items-center"
            >
              <span className={`relative block h-1 overflow-hidden rounded-full bg-white/30 transition-[width] duration-500 ${slide === index ? "w-12" : "w-6 group-hover:bg-white/55"}`}>
                {slide === index ? (
                  <span
                    // Restart the fill whenever the slide changes.
                    key={index}
                    className={cn(
                      "absolute inset-0 origin-left rounded-full bg-white",
                      // A class, not an inline style: Tailwind only keeps keyframes that a class uses.
                      autoplay && "animate-[hero-progress_7s_linear_forwards]",
                      autoplay && !playing && "[animation-play-state:paused]",
                    )}
                    onAnimationEnd={onDone}
                  />
                ) : null}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

const subscribe = () => () => {};
const seen = new Set<string>();
const titleClass = "max-w-[18ch] text-[clamp(2.5rem,1.4rem+3.4vw,4.5rem)] leading-[1.03] text-balance";

// Sponsored slides go after the first house slide, alternating with the rest.
function interleave(house: HeroSlide[], sponsored: HeroSlide[]) {
  const [first, ...rest] = house;
  const out: HeroSlide[] = first ? [first] : [];
  const length = Math.max(rest.length, sponsored.length);
  for (let i = 0; i < length; i++) {
    if (sponsored[i]) out.push(sponsored[i]);
    if (rest[i]) out.push(rest[i]);
  }
  return out;
}

export function Hero({
  slides: house,
  ads = [],
  sponsoredLabel = "Sponsored",
  previousLabel,
  nextLabel,
  pauseLabel,
  playLabel,
  slideLabel,
  secondary,
  badge,
}: {
  slides: HeroSlide[];
  /** A second action beside the house slide's button, such as WhatsApp. */
  secondary?: ReactNode;
  /** A short pill above the headline, such as "Free consultation, reply within 1 business day". */
  badge?: string;
  /** Campaigns booked for the home-hero slot. Dates are checked here, in the visitor's browser. */
  ads?: SponsorAd[];
  sponsoredLabel?: string;
  previousLabel: string;
  nextLabel: string;
  pauseLabel: string;
  playLabel: string;
  slideLabel: string;
}) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  // Autoplay rests while the visitor hovers, focuses inside, switches tabs, or presses pause.
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const reduce = useReducedMotion();
  // Empty on the server, so the first render always matches; live campaigns join after hydration.
  const liveIds = useSyncExternalStore(
    subscribe,
    () => ads.filter((ad) => isLive(ad, Date.now())).map((ad) => ad.id).join(","),
    () => "",
  );
  const slides = useMemo(() => {
    const live = ads.filter((ad) => liveIds.split(",").includes(ad.id) && ad.image);
    return interleave(
      house,
      live.map((ad) => ({
        sponsor: { id: ad.id, advertiser: ad.advertiser },
        title: ad.title,
        body: ad.body,
        cta: ad.cta,
        href: ad.href,
        image: ad.image ?? "",
        alt: "",
        position: "center",
      })),
    );
  }, [ads, house, liveIds]);
  const count = slides.length;
  const current = index < count ? index : 0;
  const slide = slides[current];
  // Only a carousel with sponsored slides moves, and never for visitors who asked for less motion.
  const carousel = count > 1;
  const autoplay = carousel && !reduce;
  const playing = autoplay && !paused && !hovering && !focused && !hidden;

  useEffect(() => {
    const onVisibility = () => setHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // A sponsored slide counts as seen once it has been the active slide for a full second.
  useEffect(() => {
    if (!slide?.sponsor) return;
    const { id } = slide.sponsor;
    const timer = setTimeout(() => {
      if (seen.has(id)) return;
      seen.add(id);
      track({ name: "ad_impression", slot: "home-hero", campaign: id });
    }, 1000);
    return () => clearTimeout(timer);
  }, [slide]);

  if (!slide) return null;

  const show = (next: number, delta: number) => {
    setDirection(delta);
    setIndex(((next % count) + count) % count);
  };
  const controls = {
    previousLabel,
    nextLabel,
    onPrevious: () => show(current - 1, -1),
    onNext: () => show(current + 1, 1),
  };
  const indicators = (
    <Indicators
      count={count}
      index={current}
      playing={playing}
      autoplay={autoplay}
      slideLabel={slideLabel}
      pauseLabel={pauseLabel}
      playLabel={playLabel}
      onSelect={(next) => show(next, next >= current ? 1 : -1)}
      onToggle={() => setPaused((value) => !value)}
      onDone={() => show(current + 1, 1)}
    />
  );
  // Same easing everywhere so image and text move as one.
  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <section
      className="relative isolate overflow-hidden bg-header text-white"
      aria-roledescription={carousel ? "carousel" : undefined}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovering(true)}
      onPointerLeave={() => setHovering(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      {/* Full-bleed photo; images crossfade with a slow settle so a change never feels like a cut. */}
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={`${slide.sponsor?.id ?? "house"}:${slide.image}`}
          className="absolute inset-0 -z-20"
          initial={reduce ? false : { opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ opacity: { duration: 0.9, ease: "easeInOut" }, scale: { duration: 1.6, ease } }}
        >
          <Image src={slide.image} alt={slide.alt} fill preload={current === 0} sizes="100vw" className="object-cover" style={{ objectPosition: slide.position }} />
        </motion.div>
      </AnimatePresence>
      {/* Neutral dark scrim, not brand blue: sponsor photos keep their true colours, and the white copy stays legible. Phones get an even scrim because the text spans the width. */}
      <div
        className="absolute inset-0 -z-10 bg-header/55 md:bg-transparent md:bg-[linear-gradient(90deg,rgb(25_27_34/0.78)_0%,rgb(25_27_34/0.58)_38%,rgb(25_27_34/0.15)_65%,transparent_85%)]"
        aria-hidden="true"
      />

      <div className="mx-auto flex min-h-[34rem] w-full max-w-6xl flex-col justify-center px-5 py-20 md:min-h-[40rem] md:px-8 md:py-28">
        {/* Announce changes only when the visitor is driving; a rotating announcement would talk over them. */}
        <div className="max-w-2xl [text-shadow:0_1px_14px_rgb(0_0_0/0.35)]" aria-live={playing ? "off" : "polite"}>
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={`${slide.sponsor?.id ?? "house"}:${slide.title}`}
              custom={direction}
              initial={reduce ? false : { opacity: 0, x: direction * 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: direction * -16 }}
              transition={{ duration: 0.4, ease }}
            >
              {slide.sponsor ? (
                <p className="mb-4 inline-flex max-w-full items-center gap-2 text-xs font-semibold">
                  <span className="rounded-full bg-white px-2.5 py-0.5 tracking-wide text-ink uppercase">{sponsoredLabel}</span>
                  <span className="truncate text-white/80">{slide.sponsor.advertiser}</span>
                </p>
              ) : badge ? (
                <p className="mb-4 text-sm font-semibold tracking-[0.08em] text-white/85 uppercase">{badge}</p>
              ) : null}
              {slide.sponsor ? (
                // Not the page heading: the h1 belongs to the site's own first slide.
                <p className={cn(titleClass, "font-display")}>{slide.title}</p>
              ) : (
                <h1 className={titleClass}>
                  <HeroTitle title={slide.title} highlight={slide.highlight} />
                </h1>
              )}
              <p className="mt-6 max-w-[48ch] text-lg leading-8 text-white/85">{slide.body}</p>
              {slide.sponsor ? (
                <a
                  href={slide.href}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  onClick={() => track({ name: "ad_click", slot: "home-hero", campaign: slide.sponsor!.id })}
                  className="mt-9 inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 text-base font-semibold text-ink transition-colors hover:bg-accent-soft"
                >
                  {slide.cta}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              ) : (
                <>
                  <div className="mt-9 flex flex-wrap items-center gap-3">
                    <Link
                      href={slide.href}
                      className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-7 text-base font-semibold text-white shadow-[0_10px_30px_rgb(0_0_0/0.25)] ring-1 ring-white/20 transition-all hover:-translate-y-0.5 hover:bg-white hover:text-brand"
                    >
                      {slide.cta}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                    {secondary}
                  </div>
                  {slide.promises?.length ? (
                    <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85">
                      {slide.promises.map((promise) => (
                        <li key={promise} className="inline-flex items-center gap-1.5">
                          <Check className="size-4 shrink-0" aria-hidden="true" />
                          {promise}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Controls sit outside the animated block, so they stay put while slides change. */}
          {carousel ? (
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
              {indicators}
              <SlideControls className="flex gap-2" {...controls} />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
