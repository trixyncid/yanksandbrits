"use client";

import { SponsoredUniversityRow, useLiveUniversityAds } from "@/components/ads/sponsored-university";
import type { SponsorAd } from "@/lib/sponsors/select";
import { Reveal } from "@/components/motion/reveal";
import { SectionIntro } from "@/components/layout/section";
import type { Bundle } from "@/content/types";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useMemo, useState, type ReactNode } from "react";

/** University directory, filled from the CMS universities slot. Renders nothing while no campaign is live. */
export function StudyAbroadUniversities({
  intro,
  ads,
  sponsoredLabel,
  majorsLabel,
}: {
  intro: Bundle["universitiesIntro"];
  ads: SponsorAd[];
  sponsoredLabel: string;
  majorsLabel: string;
}) {
  const [filter, setFilter] = useState("all");
  const sponsored = useLiveUniversityAds(ads);
  const reduce = useReducedMotion();
  const filters = useMemo(() => {
    const countries = [...new Set(sponsored.flatMap((ad) => (ad.country ? [ad.country] : [])))];
    return [{ id: "all", label: intro.allFilter }, ...countries.map((country) => ({ id: country, label: country }))];
  }, [intro, sponsored]);
  const visible = filter === "all" ? sponsored : sponsored.filter((ad) => ad.country === filter);

  if (!sponsored.length) return null;

  return (
    <section id="universities" className="scroll-mt-[var(--header-h)] bg-surface">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 md:px-8 md:py-28">
      <Reveal className="mb-10 md:mb-12">
        <SectionIntro center eyebrow={intro.eyebrow} title={intro.title} body={intro.note} />
      </Reveal>

      {/* A filter only helps once campaigns span more than one country. */}
      {filters.length > 2 ? (
        <div
          className="flex justify-center gap-2 overflow-x-auto pb-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label={intro.eyebrow}
        >
          {filters.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${active ? "bg-brand text-white" : "border border-line bg-white text-muted hover:border-brand/30 hover:text-ink"}`}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      ) : null}

      <ul className="mt-8 grid gap-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((ad) => (
            <motion.li
              key={ad.id}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <SponsoredUniversityRow ad={ad} label={sponsoredLabel} majorsLabel={majorsLabel} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      </div>
    </section>
  );
}

/** In-page link to the directory, shown only while the directory is. */
export function UniversitiesLink({ ads, label, className, children }: { ads: SponsorAd[]; label: string; className?: string; children?: ReactNode }) {
  const sponsored = useLiveUniversityAds(ads);
  if (!sponsored.length) return null;
  return (
    <a href="#universities" className={className}>
      {label}
      {children}
    </a>
  );
}
