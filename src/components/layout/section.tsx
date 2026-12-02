import { JsonLd } from "@/components/seo/json-ld";
import type { Locale } from "@/i18n/routing";
import { breadcrumbJsonLd } from "@/lib/seo/metadata";
import { cn, localePath } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

/*
 * Building blocks for every public page: bold centred section intros, pill buttons, rounded cards,
 * and logo blue as the accent. Pages compose these instead of styling sections from scratch.
 */

const tones = {
  paper: "bg-surface text-ink",
  sand: "bg-sand text-ink",
  white: "bg-white text-ink",
  ink: "bg-header text-white",
  brand: "bg-brand text-white",
  /** Pale logo-blue band with a faint grid, as behind the reference's service cards. */
  tint: "bg-accent-soft/60 text-ink",
} as const;

export type Tone = keyof typeof tones;

/** Page-width column with the site's side gutters. */
export function Container({ children, className, narrow = false }: { children: ReactNode; className?: string; narrow?: boolean }) {
  return <div className={cn("mx-auto w-full px-5 md:px-8", narrow ? "max-w-3xl" : "max-w-6xl", className)}>{children}</div>;
}

/** A full-width band. `rule` draws a hairline on top, for consecutive sections on the same tone. */
export function Section({
  id,
  children,
  tone = "paper",
  rule = false,
  narrow = false,
  className,
  innerClassName,
}: {
  id?: string;
  children: ReactNode;
  tone?: Tone;
  rule?: boolean;
  narrow?: boolean;
  className?: string;
  innerClassName?: string;
}) {
  return (
    <section id={id} className={cn("relative isolate", tones[tone], className)}>
      {tone === "tint" ? <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" /> : null}
      <Container narrow={narrow} className={cn("py-20 md:py-28", rule && "border-t border-line", innerClassName)}>
        {children}
      </Container>
    </section>
  );
}

/** Small uppercase label above a heading. */
export function Eyebrow({ children, className, light = false }: { children: ReactNode; className?: string; light?: boolean }) {
  return <p className={cn("text-sm font-semibold tracking-[0.08em] uppercase", light ? "text-white/80" : "text-brand", className)}>{children}</p>;
}

/** Serif section heading. */
export function SectionTitle({ children, className, as: Tag = "h2" }: { children: ReactNode; className?: string; as?: "h1" | "h2" }) {
  return <Tag className={cn("mt-3 max-w-[20ch] text-[clamp(2rem,1.2rem+2.4vw,3.5rem)] leading-[1.05] text-balance", className)}>{children}</Tag>;
}

/** The muted paragraph under a heading. */
export function Lead({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("mt-5 max-w-[56ch] text-lg leading-8 text-muted", className)}>{children}</p>;
}

/** Eyebrow, heading, and lead as one block, with optional actions on the right on wide screens. `center` stacks it all on the middle axis. */
export function SectionIntro({
  eyebrow,
  title,
  body,
  aside,
  center = false,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  body?: ReactNode;
  aside?: ReactNode;
  center?: boolean;
  className?: string;
}) {
  if (center)
    return (
      <div className={cn("mx-auto flex max-w-3xl flex-col items-center text-center", className)}>
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <SectionTitle className="max-w-[18ch]">{title}</SectionTitle>
        {body ? <Lead className="mx-auto">{body}</Lead> : null}
        {aside ? <div className="mt-6">{aside}</div> : null}
      </div>
    );
  return (
    <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", className)}>
      <div>
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <SectionTitle>{title}</SectionTitle>
        {body ? <Lead>{body}</Lead> : null}
      </div>
      {aside ? <div className="shrink-0">{aside}</div> : null}
    </div>
  );
}

export type Crumb = { name: string; path: string };

export function Breadcrumbs({ locale, crumbs, className, light = false }: { locale: Locale; crumbs: Crumb[]; className?: string; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("text-sm", light ? "text-white/70" : "text-muted", className)}>
      <ol className="flex flex-wrap items-center gap-2">
        {crumbs.map((crumb, index) => (
          <li key={crumb.path} className="flex items-center gap-2">
            {index > 0 ? <span aria-hidden="true">/</span> : null}
            {index === crumbs.length - 1 ? (
              <span aria-current="page" className={light ? "text-white" : "text-ink"}>
                {crumb.name}
              </span>
            ) : (
              <Link href={localePath(locale, crumb.path)} className={cn("underline-offset-4 hover:underline", light ? "hover:text-white" : "hover:text-ink")}>
                {crumb.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * The opening of every inner page. Breadcrumbs (with their JSON-LD), eyebrow, bold title, lead, and actions.
 * - With `image`: a full-bleed photo banner with the logo-blue wash from the left, like the home hero.
 * - Without: a pale blue band with a faint grid; `aside` (a panel, stats, a form) sits on the right on wide screens.
 */
export function PageHeader({
  locale,
  crumbs,
  eyebrow,
  title,
  body,
  actions,
  aside,
  image,
  children,
}: {
  locale: Locale;
  crumbs: Crumb[];
  eyebrow?: ReactNode;
  title: ReactNode;
  body?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  image?: { src: string; alt?: string; position?: string };
  children?: ReactNode;
}) {
  if (image)
    return (
      <header className="relative isolate overflow-hidden bg-brand-deep text-white">
        <JsonLd data={breadcrumbJsonLd(locale, crumbs)} />
        <Image src={image.src} alt={image.alt ?? ""} fill preload sizes="100vw" className="-z-20 object-cover" style={{ objectPosition: image.position ?? "center" }} />
        <div
          className="absolute inset-0 -z-10 bg-brand-deep/75 md:bg-transparent md:bg-[linear-gradient(90deg,var(--brand-deep)_0%,rgb(26_43_120/0.9)_32%,rgb(26_43_120/0.4)_62%,rgb(26_43_120/0.15)_100%)]"
          aria-hidden="true"
        />
        <Container className="flex min-h-[26rem] flex-col pt-8 pb-16 md:min-h-[30rem] md:pb-20">
          <Breadcrumbs locale={locale} crumbs={crumbs} light />
          <div className="my-auto max-w-2xl pt-12">
            {eyebrow ? <Eyebrow light>{eyebrow}</Eyebrow> : null}
            <h1 className="mt-3 text-[clamp(2.4rem,1.4rem+3vw,4rem)] leading-[1.04] text-balance">{title}</h1>
            {body ? <p className="mt-5 max-w-[52ch] text-lg leading-8 text-white/85">{body}</p> : null}
            {actions ? <div className="mt-8 flex flex-wrap items-center gap-3">{actions}</div> : null}
            {children}
          </div>
        </Container>
      </header>
    );

  return (
    <header className="relative isolate overflow-hidden bg-accent-soft/60">
      <JsonLd data={breadcrumbJsonLd(locale, crumbs)} />
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <Container className="pt-8 pb-16 md:pb-24">
        <Breadcrumbs locale={locale} crumbs={crumbs} />
        <div className={cn("mt-12 grid gap-12 md:mt-16", aside ? "lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16" : "text-center")}>
          <div className={aside ? undefined : "mx-auto flex max-w-3xl flex-col items-center"}>
            {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
            <h1 className="mt-3 max-w-[20ch] text-[clamp(2.4rem,1.4rem+3vw,4rem)] leading-[1.04] text-balance">{title}</h1>
            {body ? <Lead className={cn("text-xl", !aside && "mx-auto")}>{body}</Lead> : null}
            {actions ? <div className={cn("mt-8 flex flex-wrap items-center gap-3", !aside && "justify-center")}>{actions}</div> : null}
            {children}
          </div>
          {aside ? <div>{aside}</div> : null}
        </div>
      </Container>
    </header>
  );
}
