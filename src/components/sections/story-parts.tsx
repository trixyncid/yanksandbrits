import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";
import { ArrowRight, Check, Lock, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

/** The flag emoji for an ISO alpha-2 code, built from regional indicator letters. */
export function Flag({ code, className }: { code: string | null; className?: string }) {
  if (!code) return null;
  const emoji = String.fromCodePoint(...[...code.toUpperCase()].map((letter) => 0x1f1e6 + letter.charCodeAt(0) - 65));
  return (
    <span className={cn("leading-none", className)} aria-hidden="true">
      {emoji}
    </span>
  );
}

const asNumber = (value: string) => Number(value.replace(",", "."));

/**
 * Before and after as two bars on the same scale, so the jump reads at a glance.
 * Falls back to plain "5.5 → 7.0" when the scores are not numbers (e.g. "HSK 3 → HSK 5").
 */
export function ScoreJourney({ label, before, after, gain, tone = "light" }: { label: string; before: string; after: string; gain: string | null; tone?: "light" | "dark" }) {
  if (!before) return null;
  const from = asNumber(before);
  const to = asNumber(after);
  const numeric = after && Number.isFinite(from) && Number.isFinite(to) && to > 0;
  const dark = tone === "dark";
  const summary = `${label ? `${label}: ` : ""}${before}${after ? ` to ${after}` : ""}${gain ? `, ${gain}` : ""}`;

  return (
    <figure aria-label={summary}>
      <figcaption className={cn("flex items-center justify-between gap-3 text-xs font-semibold tracking-[0.14em] uppercase", dark ? "text-white/60" : "text-muted")}>
        <span>{label || "Score"}</span>
        {gain ? <span className={cn("text-[0.75rem] tracking-normal normal-case tabular-nums", dark ? "text-white" : "text-brand")}>{gain}</span> : null}
      </figcaption>
      {numeric ? (
        <div className="mt-3 grid gap-2" aria-hidden="true">
          {[
            { name: "Before", value: before, width: Math.max(8, Math.min(100, (from / Math.max(from, to)) * 100)), strong: false },
            { name: "After", value: after, width: 100, strong: true },
          ].map((row) => (
            <div key={row.name} className="grid grid-cols-[3.5rem_1fr_3rem] items-center gap-3">
              <span className={cn("text-xs", dark ? "text-white/60" : "text-muted")}>{row.name}</span>
              <span className={cn("h-1.5 overflow-hidden", dark ? "bg-white/15" : "bg-line")}>
                <span className={cn("block h-full", row.strong ? (dark ? "bg-white" : "bg-brand") : dark ? "bg-white/45" : "bg-ink/35")} style={{ width: `${row.width}%` }} />
              </span>
              <span className={cn("text-right text-base font-semibold tabular-nums", dark ? "text-white" : "text-ink")}>{row.value}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className={cn("mt-2 flex items-center gap-2 font-display text-3xl tabular-nums", dark ? "text-white" : "text-ink")}>
          {before}
          {after ? (
            <>
              <ArrowRight className="size-5 opacity-50" aria-hidden="true" />
              {after}
            </>
          ) : null}
        </p>
      )}
    </figure>
  );
}

const trustIcons = [Check, ShieldCheck, Lock];

/**
 * The dark closing panel shared by the articles, expo, FAQ, and stories pages: title, body, pill actions,
 * and a trust row of the contact promises.
 */
export function ClosePanel({ title, body, actions, promises }: { title: ReactNode; body: ReactNode; actions: ReactNode; promises: string[] }) {
  return (
    <section className="bg-white px-5 py-20 md:px-8 md:py-28">
      <Reveal className="relative isolate mx-auto w-full max-w-6xl overflow-hidden rounded-[2rem] bg-brand-deep px-6 py-14 text-white md:px-14 md:py-20">
        <div className="bg-grid-light pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 -bottom-40 -z-10 size-[30rem] rounded-full bg-[radial-gradient(closest-side,rgb(37_60_161/0.9),transparent)]" aria-hidden="true" />
        <div className="max-w-2xl">
          <h2 className="max-w-[18ch] text-[clamp(2rem,1.2rem+2.6vw,3.25rem)] leading-[1.05] text-balance">{title}</h2>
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

/** Pill classes for the close panel: white primary (brand blue would vanish on the navy) and the outlined secondary. */
export const closePrimary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-7 text-base font-semibold text-brand transition-colors hover:bg-accent-soft";
export const closeSecondary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/40 px-7 text-base font-semibold text-white transition-colors hover:bg-white/10";
