import { LeadForm } from "@/components/forms/lead-form";
import { FaqList } from "@/components/layout/faq-list";
import { Eyebrow, Lead, PageHeader, Section, SectionIntro, SectionTitle } from "@/components/layout/section";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import type { Bundle } from "@/content/types";
import type { Locale } from "@/i18n/routing";
import type { ProgramLink } from "@/lib/programs/types";
import { messageFor, whatsappHref } from "@/lib/content";
import type { Faq } from "@/lib/faqs/schema";
import { localePath } from "@/lib/utils";
import { ArrowRight, Check, Clock, Lock, MapPin, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { branches, mapsHref, openingHours } from "@/content/branches";

function MarkedTitle({ title, highlight }: { title: string; highlight: string }) {
  const index = title.toLowerCase().indexOf(highlight.toLowerCase());
  if (!highlight || index < 0) return title;
  return (
    <>
      {title.slice(0, index)}
      <span className="text-brand">{title.slice(index, index + highlight.length)}</span>
      {title.slice(index + highlight.length)}
    </>
  );
}

const trustIcons = [Check, ShieldCheck, Lock];

/** `faqs`: the questions marked "Show on the Contact page" in the CMS. */
export function ContactView({ locale, copy, programs, faqs }: { locale: Locale; copy: Bundle; programs: ProgramLink[]; faqs: Faq[] }) {
  const text = copy.contact;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: copy.nav.contact, path: "/contact" },
  ];
  const wa = whatsappHref(messageFor(copy.whatsapp.pageText, { page: copy.nav.contact }));

  return (
    <>
      {/* 1. Intro + form — the conversion point sits above the fold */}
      <PageHeader
        locale={locale}
        crumbs={crumbs}
        eyebrow={text.eyebrow}
        title={<MarkedTitle title={text.title} highlight={text.highlight} />}
        body={text.body}
        aside={
          <Reveal delay={0.1} className="min-w-0">
            <div id="form" className="scroll-mt-[calc(var(--header-h)+1rem)]">
              <LeadForm locale={locale} copy={copy.form} programs={programs} whatsappHref={wa} />
            </div>
            <p className="mt-4 text-center text-sm leading-6 text-muted">{text.formNote}</p>
          </Reveal>
        }
      >
        <ul className="mt-9 grid gap-3">
          {text.promises.map((promise) => (
            <li key={promise} className="flex items-center gap-3 font-semibold text-ink">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-white">
                <Check className="size-3.5" aria-hidden="true" />
              </span>
              {promise}
            </li>
          ))}
        </ul>
        <a href="#branches" className="mt-8 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand underline-offset-4 hover:underline">
          <MapPin className="size-4" aria-hidden="true" />
          {text.visitLink}
          <ArrowRight className="size-4 rotate-90" aria-hidden="true" />
        </a>
      </PageHeader>

      {/* 2. Visit — the only other way in: the form, or a branch in person */}
      <Section id="branches" tone="white" className="scroll-mt-[var(--header-h)]">
        <Reveal>
          <SectionIntro center eyebrow={text.visitEyebrow} title={text.visitTitle} body={text.visitBody} />
        </Reveal>

        <Stagger as="ul" className="mx-auto mt-14 grid max-w-5xl gap-5 md:grid-cols-2">
          {branches.map((branch) => (
            <StaggerItem key={branch.name} as="li">
              <article className="flex h-full flex-col rounded-3xl border border-line bg-white p-7 shadow-[0_24px_60px_rgb(25_27_34/0.06)]">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-brand">
                    <MapPin className="size-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-brand">{branch.locality}</span>
                </div>
                <h3 className="mt-5 font-display text-2xl text-ink">{branch.name}</h3>
                <p className="mt-2 text-[0.95rem] leading-7 text-muted">{branch.address}</p>
                <div className="mt-6 rounded-2xl bg-accent-soft/50 p-4 text-sm leading-6 text-muted">
                  <p className="flex items-center gap-2 font-semibold text-ink">
                    <Clock className="size-4 text-brand" aria-hidden="true" />
                    {text.hoursLabel}
                  </p>
                  {openingHours.map((slot) => (
                    <p key={slot.days} className="mt-1">
                      {slot.days}: {slot.opens} - {slot.closes} WIB
                    </p>
                  ))}
                </div>
                <div className="mt-auto pt-6">
                  <a
                    href={mapsHref(branch)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent-soft px-5 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
                  >
                    {text.directions}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </a>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      {/* 3. What happens next — removes the "then what?" doubt */}
      <Section tone="tint">
        <Reveal>
          <SectionIntro center eyebrow={text.nextEyebrow} title={text.nextTitle} body={text.nextBody} />
        </Reveal>

        <Stagger as="ol" className="mt-14 grid gap-5 lg:grid-cols-3">
          {text.steps.map((step, index) => (
            <StaggerItem key={step.heading} as="li" className="relative flex flex-col rounded-3xl border border-line bg-white p-6">
              <p className="text-xs font-semibold tracking-[0.08em] text-brand uppercase">Step · {String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 text-lg text-ink">{step.heading}</h3>
              <p className="mt-2 text-[0.95rem] leading-6 text-muted">{step.body}</p>
              {index < text.steps.length - 1 ? (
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
        <p className="mt-6 text-center text-sm leading-6 text-muted">{copy.finalCta.reassurance}</p>
      </Section>

      {/* 4. FAQ — answer the objections that stall a submit. Left out when none are marked for this page. */}
      {faqs.length ? (
        <Section tone="white">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <Reveal>
              <Eyebrow>{text.faqEyebrow}</Eyebrow>
              <SectionTitle className="max-w-[14ch]">{text.faqTitle}</SectionTitle>
              <Lead className="max-w-[34ch]">{text.faqBody}</Lead>
              <Link href={localePath(locale, "/faq")} className="mt-6 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent-soft px-5 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white">
                {copy.footer.faq}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Reveal>
            <Reveal delay={0.08}>
              <FaqList items={faqs} />
            </Reveal>
          </div>
        </Section>
      ) : null}

      {/* 5. Closing — one last nudge back to the form */}
      <section className="bg-white px-5 py-20 md:px-8 md:py-28">
        <Reveal className="relative isolate mx-auto w-full max-w-6xl overflow-hidden rounded-[2rem] bg-brand-deep px-6 py-14 text-white md:px-14 md:py-20">
          <div className="bg-grid-light pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-24 -bottom-40 -z-10 size-[30rem] rounded-full bg-[radial-gradient(closest-side,rgb(37_60_161/0.9),transparent)]" aria-hidden="true" />
          <div className="max-w-2xl">
            <h2 className="max-w-[18ch] text-[clamp(2rem,1.2rem+2.6vw,3.5rem)] leading-[1.05] text-balance">{text.closingTitle}</h2>
            <p className="mt-5 max-w-[48ch] text-lg leading-8 text-white/80">{text.closingBody}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#form" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-7 text-base font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white hover:text-brand">
                {text.closingCta}
                <ArrowRight className="size-4 -rotate-90" aria-hidden="true" />
              </a>
              <a href="#branches" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/40 px-7 text-base font-semibold text-white transition-colors hover:bg-white/10">
                <MapPin className="size-4" aria-hidden="true" />
                {text.closingVisit}
              </a>
            </div>
          </div>
          <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-6 text-sm text-white/80">
            {text.promises.map((promise, index) => {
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
    </>
  );
}
