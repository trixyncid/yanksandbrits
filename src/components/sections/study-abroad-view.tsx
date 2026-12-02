import { WhatsappIcon } from "@/components/layout/social-icons";
import { WhatsappButton } from "@/components/layout/trackers";
import { Eyebrow, PageHeader, SectionIntro, SectionTitle } from "@/components/layout/section";
import { ClosingPanel, StepCards, pill } from "@/components/sections/programs-view";
import { Reveal } from "@/components/motion/reveal";
import { StudyAbroadUniversities, UniversitiesLink } from "@/components/sections/study-abroad-universities";
import type { Bundle } from "@/content/types";
import type { Locale } from "@/i18n/routing";
import type { SponsorAd } from "@/lib/sponsors/select";
import { messageFor, whatsappHref } from "@/lib/content";
import { localePath } from "@/lib/utils";
import { ArrowDown, ArrowRight, Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function StudyAbroadView({ locale, copy, universityAds }: { locale: Locale; copy: Bundle; universityAds: SponsorAd[] }) {
  const consult = `${localePath(locale, "/contact")}#form`;
  const home = "Home";
  const crumbs = [
    { name: home, path: "/" },
    { name: copy.nav.studyAbroad, path: "/study-abroad" },
  ];
  const labels = {
    process: "The process",
    next: "Ready to compare campuses?",
    nextBody:
      "Tell us the country, subject, and budget. We will map the next steps — without promising admission.",
    exploreProcess: "See the process",
    exploreUniversities: "Browse universities",
    ask: "Ask on WhatsApp",
  };
  const [who, what] = copy.studyAbroad.blocks;
  const wa = whatsappHref(messageFor(copy.whatsapp.pageText, { page: copy.nav.studyAbroad }));

  return (
    <>
      <PageHeader
        locale={locale}
        crumbs={crumbs}
        image={{ src: "/images/london.jpg", position: "center 35%" }}
        eyebrow={copy.studyAbroad.eyebrow}
        title={copy.studyAbroad.title}
        body={copy.studyAbroad.body}
        actions={
          <>
            <Link href={consult} className={pill.light}>
              {copy.nav.cta}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <a href="#process" className={pill.ghost}>
              {labels.exploreProcess}
              <ArrowDown className="size-4" aria-hidden="true" />
            </a>
          </>
        }
      />

      {/* Who it's for, and what we do as a checklist, beside a photo. */}
      <section className="bg-white">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-20 md:px-8 md:py-28 lg:grid-cols-2 lg:gap-16">
          <Reveal className="relative order-last lg:order-first">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-sand">
              <Image src="/images/class.jpg" alt="" fill className="object-cover" sizes="(min-width: 1024px) 560px, 100vw" />
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <Eyebrow>{who?.heading}</Eyebrow>
            <SectionTitle className="max-w-[20ch] text-[clamp(1.9rem,1.2rem+1.8vw,2.85rem)] leading-[1.12]">{who?.body}</SectionTitle>
            <div className="mt-8 rounded-3xl border border-line bg-surface p-6">
              <p className="text-xs font-semibold tracking-[0.08em] text-brand uppercase">{what?.heading}</p>
              <p className="mt-2 leading-7 text-ink">{what?.body}</p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {copy.services.items.map((item) => (
                  <li key={item.heading} className="flex items-center gap-2.5 font-semibold text-ink">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-white">
                      <Check className="size-3.5" aria-hidden="true" />
                    </span>
                    {item.heading}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={consult} className={pill.primary}>
                {copy.nav.cta}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <UniversitiesLink ads={universityAds} label={labels.exploreUniversities} className={pill.soft}>
                <ArrowRight className="size-4" aria-hidden="true" />
              </UniversitiesLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="relative isolate scroll-mt-[var(--header-h)] bg-accent-soft/60">
        <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="mx-auto w-full max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <Reveal>
            <SectionIntro center eyebrow={labels.process} title={copy.services.title} body={copy.services.body} />
          </Reveal>
          <StepCards steps={copy.services.items.map((item) => ({ title: item.heading, body: item.body }))} />
        </div>
      </section>

      {/* University directory — CMS university campaigns; hidden while none is live */}
      <StudyAbroadUniversities intro={copy.universitiesIntro} ads={universityAds} sponsoredLabel={copy.ads.sponsored} majorsLabel={"Majors"} />

      <ClosingPanel
        title={labels.next}
        body={labels.nextBody}
        promises={copy.contact.promises}
        actions={
          <>
            <Link href={consult} className={pill.light}>
              {copy.nav.cta}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <WhatsappButton href={wa} fallbackHref={consult} label={labels.ask} page="study-abroad" className={pill.ghost}>
              <WhatsappIcon className="size-4" />
              {labels.ask}
            </WhatsappButton>
          </>
        }
      />
    </>
  );
}
