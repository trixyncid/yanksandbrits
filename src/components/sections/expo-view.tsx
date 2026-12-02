import { WhatsappIcon } from "@/components/layout/social-icons";
import { JsonLd } from "@/components/seo/json-ld";
import { WhatsappButton } from "@/components/layout/trackers";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import type { Bundle } from "@/content/types";
import type { Locale } from "@/i18n/routing";
import { messageFor, whatsappHref } from "@/lib/content";
import { expoDateLabel } from "@/lib/expos/format";
import type { Expo } from "@/lib/expos/schema";
import { localePath } from "@/lib/utils";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { PageHeader, SectionIntro } from "@/components/layout/section";
import { ClosePanel, closePrimary, closeSecondary } from "@/components/sections/story-parts";
import Image from "next/image";
import Link from "next/link";

/** The Expo page. The lineup comes from the CMS (Expos); `copy` supplies headings and labels. */
export function ExpoView({ locale, copy, expos }: { locale: Locale; copy: Bundle; expos: Expo[] }) {
  const consult = `${localePath(locale, "/contact")}#form`;
  const page = copy.expoPage;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: copy.nav.expo, path: "/expo" },
  ];
  const wa = whatsappHref(messageFor(copy.whatsapp.pageText, { page: copy.nav.expo }));
  const seeLineup = "See the lineup";
  const dated = expos.filter((expo) => expo.startsAt);
  // Search engines can show dated expos as events; ones awaiting a date are left out.
  const events = dated.map((expo) => ({
    "@context": "https://schema.org",
    "@type": "EducationEvent",
    name: expo.name,
    description: expo.summary,
    startDate: expo.startsAt,
    ...(expo.endsAt ? { endDate: expo.endsAt } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: expo.venue || expo.city, address: { "@type": "PostalAddress", addressLocality: expo.city, addressCountry: "ID" } },
    ...(expo.image ? { image: expo.image } : {}),
  }));

  return (
    <>
      {events.map((event) => (
        <JsonLd key={`${event.name}-${event.startDate}`} data={event} />
      ))}

      <PageHeader
        locale={locale}
        crumbs={crumbs}
        eyebrow={page.eyebrow}
        title={page.title}
        body={page.body}
        image={{ src: "/images/london.jpg", alt: "" }}
        actions={
          <>
            {expos.length ? (
              <a href="#lineup" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 text-base font-semibold text-brand transition-colors hover:bg-accent-soft">
                {seeLineup}
                <ArrowDown className="size-4" aria-hidden="true" />
              </a>
            ) : null}
            <WhatsappButton
              href={wa}
              fallbackHref={consult}
              label={page.ask}
              page="expo"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/50 px-7 text-base font-semibold text-white transition-colors hover:bg-white/10"
            >
              <WhatsappIcon className="size-4" />
              {page.ask}
            </WhatsappButton>
          </>
        }
      />

      <section id="lineup" className="relative isolate scroll-mt-[var(--header-h)] bg-accent-soft/60">
        <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="mx-auto w-full max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <Reveal>
            <SectionIntro center eyebrow={page.lineupEyebrow} title={page.lineupTitle} body={dated.length === 0 ? page.lineupNote : undefined} />
          </Reveal>

          {expos.length === 0 ? <p className="mx-auto mt-10 max-w-[48ch] rounded-3xl border border-line bg-white p-8 text-center text-lg text-muted">{copy.previews.expo.empty}</p> : null}
          <Stagger as="ul" className={expos.length ? "mt-14 grid gap-5 md:grid-cols-2" : "hidden"}>
            {expos.map((event) => {
              const date = expoDateLabel(event);
              const place = [event.venue, event.city].filter(Boolean).join(", ") || page.venueValue;
              const eventWa = whatsappHref(messageFor(copy.whatsapp.pageText, { page: event.name }));
              return (
                <StaggerItem key={event.slug} as="li" className="h-full">
                  <article id={event.slug} className="flex h-full scroll-mt-28 flex-col rounded-3xl border border-line bg-white p-2.5 transition-shadow duration-300 hover:shadow-[0_24px_50px_rgb(37_60_161/0.12)]">
                    {event.image ? (
                      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-sand">
                        <Image src={event.image} alt={event.imageAlt} fill className="object-cover" sizes="(min-width: 768px) 50vw, 100vw" />
                      </div>
                    ) : null}
                    <div className="flex flex-1 flex-col px-4 pt-5 pb-4">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-2xl leading-tight text-ink">{event.name}</h3>
                        {event.city ? <span className="shrink-0 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-brand">{event.city}</span> : null}
                      </div>
                      <p className="mt-3 flex-1 text-[0.95rem] leading-7 text-muted">{event.summary}</p>
                      {event.covers.length ? (
                        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={page.coversLabel}>
                          {event.covers.map((cover) => (
                            <li key={cover} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-ink">
                              {cover}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      <dl className="mt-6 grid gap-4 border-t border-line pt-5 text-sm sm:grid-cols-3">
                        <div>
                          <dd className="font-semibold text-ink">{date ? <time dateTime={event.startsAt!}>{date}</time> : page.datePending}</dd>
                          <dt className="mt-0.5 text-xs text-muted">{page.dateLabel}</dt>
                        </div>
                        <div>
                          <dd className="font-semibold text-ink">{place}</dd>
                          <dt className="mt-0.5 text-xs text-muted">{page.venueLabel}</dt>
                        </div>
                        {event.audience ? (
                          <div>
                            <dd className="font-semibold text-ink">{event.audience}</dd>
                            <dt className="mt-0.5 text-xs text-muted">{page.audienceLabel}</dt>
                          </div>
                        ) : null}
                      </dl>
                      <div className="mt-6 flex flex-wrap gap-2">
                        {event.registerUrl ? (
                          <a
                            href={event.registerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-deep"
                          >
                            {page.register}
                            <ArrowUpRight className="size-4" aria-hidden="true" />
                          </a>
                        ) : (
                          <Link href={consult} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-deep">
                            {page.register}
                            <ArrowRight className="size-4" aria-hidden="true" />
                          </Link>
                        )}
                        <WhatsappButton
                          href={eventWa}
                          fallbackHref={consult}
                          label={page.ask}
                          page="expo"
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent-soft px-5 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
                        >
                          <WhatsappIcon className="size-4" />
                          {page.ask}
                        </WhatsappButton>
                      </div>
                    </div>
                  </article>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>

      <ClosePanel
        title={page.next}
        body={page.nextBody}
        promises={copy.contact.promises}
        actions={
          <>
            <Link href={consult} className={closePrimary}>
              {page.register}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <WhatsappButton href={wa} fallbackHref={consult} label={page.ask} page="expo" className={closeSecondary}>
              <WhatsappIcon className="size-4" />
              {page.ask}
            </WhatsappButton>
          </>
        }
      />
    </>
  );
}
