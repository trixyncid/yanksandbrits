import { WhatsappLeadProvider } from "@/components/forms/whatsapp-lead-dialog";
import { branches, mapsHref, openingHours } from "@/content/branches";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteNav, SiteNavFallback, type NavModel } from "@/components/layout/site-nav";
import { FacebookIcon, InstagramIcon, TikTokIcon, YoutubeIcon } from "@/components/layout/social-icons";
import { StickyHeader } from "@/components/layout/sticky-header";
import { AttributionCapture, FloatingWhatsapp, ScrollDepth } from "@/components/layout/trackers";
import type { Bundle } from "@/content/types";
import type { Locale } from "@/i18n/routing";
import type { Program } from "@/lib/programs/types";
import { getSettings, messageFor, whatsappHref } from "@/lib/content";
import { localePath } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";


export function Shell({ locale, copy, programs, hidden, children }: { locale: Locale; copy: Bundle; programs: Program[]; hidden: Set<string>; children: ReactNode }) {
  const shown = (path: string) => !hidden.has(path);
  const settings = getSettings();
  const company = settings.companyName;
  const consult = localePath(locale, "/contact");
  const generalWa = whatsappHref(messageFor(copy.whatsapp.generalText, {}));
  const nav: NavModel = {
    label: copy.navMenu.label,
    programs: {
      label: copy.nav.programs,
      href: localePath(locale, "/programs"),
      allLabel: copy.navMenu.allPrograms,
      items: programs.map((program) => ({
        href: localePath(locale, `/programs/${program.slug}`),
        name: program.name,
        tag: program.tag,
        summary: program.summary,
      })),
      help: { title: copy.navMenu.helpTitle, body: copy.navMenu.helpBody, cta: copy.nav.cta, href: `${consult}#form` },
    },
    links: [
      { href: localePath(locale, "/study-abroad"), label: copy.nav.studyAbroad },
    ],
    explore: {
      label: copy.navMenu.explore,
      items: (
        [
          { path: "/expo", label: copy.nav.expo, body: copy.navMenu.descriptions.expo, icon: "expo" },
          { path: "/articles", label: copy.nav.articles, body: copy.navMenu.descriptions.articles, icon: "articles" },
          { path: "/success-stories", label: copy.footer.success, body: copy.navMenu.descriptions.stories, icon: "stories" },
          { path: "/faq", label: copy.footer.faq, body: copy.navMenu.descriptions.faq, icon: "faq" },
        ] as const
      )
        .filter((item) => shown(item.path))
        .map(({ path, ...item }) => ({ ...item, href: localePath(locale, path) })),
    },
    contact: { href: consult, label: copy.nav.contact },
  };
  // Only profiles that are set; the Social heading is left out when there are none.
  const socials = [
    { href: settings.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: settings.tiktok, label: "TikTok", Icon: TikTokIcon },
    { href: settings.youtube, label: "YouTube", Icon: YoutubeIcon },
    { href: settings.facebook, label: "Facebook", Icon: FacebookIcon },
  ].flatMap((social) => (social.href ? [{ ...social, href: social.href }] : []));

  return (
    <WhatsappLeadProvider
      locale={locale}
      form={copy.form}
      popup={copy.whatsapp}
      closeLabel={"Close"}
      programs={programs.map((program) => ({ slug: program.slug, name: program.name }))}
    >
      <a className="skip-link" href="#content">
        {copy.a11y.skip}
      </a>
      <StickyHeader>
        <div className="mx-auto flex h-[var(--header-h)] w-full max-w-6xl items-center gap-3 px-5 md:px-8">
          <Link href={localePath(locale)} className="relative flex h-9 w-[7.25rem] shrink-0 items-center sm:h-10 sm:w-36" aria-label={company ?? "Yanks and Brits"}>
            <Image src="/yb-logo.svg" alt={company ?? "Yanks and Brits"} fill className="site-logo object-contain object-left transition-[filter] duration-300" sizes="144px" priority />
          </Link>
          <Suspense fallback={<SiteNavFallback nav={nav} />}>
            <SiteNav nav={nav} />
          </Suspense>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <Link
              href={`${consult}#form`}
              className="nav-cta hidden min-h-10 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-deep lg:inline-flex"
            >
              {copy.nav.cta}
            </Link>
            <MobileNav
              label={copy.a11y.menu}
              closeLabel={copy.a11y.close}
              logoLabel={company ?? "Yanks and Brits"}
              nav={nav}
              cta={{ label: copy.nav.cta, href: `${consult}#form` }}
              whatsapp={{ label: copy.whatsapp.float, href: generalWa }}
            />
          </div>
        </div>
      </StickyHeader>
      <main id="content" className="flex-1">
        {children}
      </main>
      <footer className="relative isolate overflow-hidden bg-brand text-white">
        <div className="bg-grid-light pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 pt-16 pb-12 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-8 md:pt-20">
          <div>
            <Link href={localePath(locale)} className="relative block h-10 w-40" aria-label={company ?? "Home"}>
              <Image src="/yb-logo.svg" alt={company ?? ""} fill className="object-contain object-left brightness-0 invert" sizes="160px" />
            </Link>
            {settings.tagline ? <p className="mt-5 max-w-xs text-[0.95rem] leading-7 text-white/80">{settings.tagline}</p> : null}
            {socials.length ? (
              <ul className="mt-6 flex flex-wrap gap-2" aria-label={copy.footer.social}>
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="grid size-10 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white hover:text-brand"
                    >
                      <Icon className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-8 space-y-4 text-sm leading-6">
              {branches.map((branch) => (
                <div key={branch.name}>
                  <p className="font-semibold">{branch.name}</p>
                  <a href={mapsHref(branch)} target="_blank" rel="noopener noreferrer" className="text-white/75 underline-offset-4 transition-colors hover:text-white hover:underline">
                    {branch.address}
                  </a>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="font-semibold">{copy.footer.programs}</p>
            <ul className="mt-4 space-y-3 text-[0.95rem] text-white/80">
              {programs.map((program) => (
                <li key={program.slug}>
                  <Link href={localePath(locale, `/programs/${program.slug}`)} className="transition-colors hover:text-white">
                    {program.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold">{copy.footer.company}</p>
            <ul className="mt-4 space-y-3 text-[0.95rem] text-white/80 [&_a:hover]:text-white [&_a]:transition-colors">
              <li><Link href={localePath(locale, "/study-abroad")}>{copy.nav.studyAbroad}</Link></li>
              {shown("/faq") ? <li><Link href={localePath(locale, "/faq")}>{copy.footer.faq}</Link></li> : null}
              {shown("/success-stories") ? <li><Link href={localePath(locale, "/success-stories")}>{copy.footer.success}</Link></li> : null}
              <li><Link href={localePath(locale, "/articles")}>{copy.nav.articles}</Link></li>
              <li><Link href={localePath(locale, "/contact")}>{copy.nav.contact}</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold">{copy.footer.hours}</p>
            <ul className="mt-4 space-y-3 text-[0.95rem] text-white/80">
              {openingHours.map((slot) => (
                <li key={slot.days}>
                  {slot.days}
                  <br />
                  {slot.opens} - {slot.closes} WIB
                </li>
              ))}
            </ul>
            <p className="mt-8 font-semibold">{copy.footer.legal}</p>
            <ul className="mt-4 space-y-3 text-[0.95rem] text-white/80 [&_a:hover]:text-white">
              <li><Link href={localePath(locale, "/privacy")}>{copy.footer.privacy}</Link></li>
              <li><Link href={localePath(locale, "/terms")}>{copy.footer.terms}</Link></li>
            </ul>
          </div>
        </div>
        <div className="mx-auto w-full max-w-6xl border-t border-white/15 px-5 py-6 text-sm text-white/70 md:px-8">{copy.footer.cityNote}</div>
        {/* Oversized wordmark, cropped by the page edge: decoration only. */}
        <p className="pointer-events-none -mb-[0.22em] px-4 text-center font-display text-[clamp(3.5rem,13vw,12rem)] leading-none whitespace-nowrap text-white/10 select-none" aria-hidden="true">
          {company ?? "Yanks and Brits"}
        </p>
      </footer>
      <FloatingWhatsapp href={generalWa} fallbackHref={`${consult}#form`} label={copy.whatsapp.float} />
      <AttributionCapture />
      <ScrollDepth />
    </WhatsappLeadProvider>
  );
}
