"use client";

import { Flag } from "@/components/sections/story-parts";
import type { Story } from "@/lib/stories/schema";
import { cn } from "@/lib/utils";
import { UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

/** Program filter chips and the story cards. Chips only appear when stories span more than one program. */
export function StoryGrid({ stories, hrefFor }: { stories: Story[]; hrefFor: Record<string, string> }) {
  const programs = [...new Map(stories.flatMap((story) => (story.program ? [[story.program.slug, story.program.name] as const] : []))).entries()];
  const [filter, setFilter] = useState<string | null>(null);
  const visible = filter ? stories.filter((story) => story.program?.slug === filter) : stories;
  const chips = [{ slug: null, name: "All stories", count: stories.length }, ...programs.map(([slug, name]) => ({ slug, name, count: stories.filter((story) => story.program?.slug === slug).length }))];

  return (
    <>
      {programs.length > 1 ? (
        <div className="mt-8 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter stories by program">
          {chips.map((chip) => {
            const active = filter === chip.slug;
            return (
              <button
                key={chip.slug ?? "all"}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(chip.slug)}
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors",
                  active ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand/40 hover:text-brand",
                )}
              >
                {chip.name}
                <span className={cn("text-xs font-normal tabular-nums", active ? "text-white/70" : "text-muted")}>{chip.count}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
        {visible.map((story) => (
          <li key={story.slug}>
            <article className="group relative flex h-full flex-col rounded-3xl border border-line bg-white p-2.5 transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-[0_24px_50px_rgb(37_60_161/0.12)]">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand">
                {story.photo ? (
                  <Image src={story.photo} alt={story.photoAlt} fill className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                ) : (
                  <span className="grid size-full place-items-center text-muted/40" aria-hidden="true">
                    <UserRound className="size-14" />
                  </span>
                )}
              </div>
              {story.scoreGain ? (
                <p className="mx-3 mt-4 w-fit rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-brand tabular-nums">
                  {story.scoreGain} {story.program?.name ?? ""}
                </p>
              ) : null}
              <p className={`${story.scoreGain ? "mt-3" : "mt-4"} mx-3 mb-4 line-clamp-3 font-display text-xl leading-snug text-ink group-hover:text-brand`}>“{story.headline}”</p>
              <div className="mx-3 mt-auto border-t border-line pt-4 pb-3">
                <h3 className="truncate text-base font-semibold">
                  {/* The whole card is the link. */}
                  <Link href={hrefFor[story.slug]} className="after:absolute after:inset-0">
                    {story.studentName}
                  </Link>
                </h3>
                {story.destination || story.country ? (
                  <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-muted">
                    <Flag code={story.countryCode} />
                    <span className="truncate">{story.destination || story.country}</span>
                  </p>
                ) : null}
              </div>
            </article>
          </li>
        ))}
      </ul>
    </>
  );
}
