import { HomeView } from "@/components/sections/home-view";
import { getPublishedArticles } from "@/lib/articles";
import { getBundle, getSettings } from "@/lib/content";
import { getNextExpo } from "@/lib/expos";
import { getHomeContent } from "@/lib/home";
import { getPrograms } from "@/lib/programs";
import { getSponsors } from "@/lib/sponsors";
import { getEmptySections } from "@/lib/site-sections";
import { getTestimonials } from "@/lib/testimonials";
import { resolveLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await resolveLocale(params);
  const copy = getBundle(locale);
  // The layout's title template skips its own segment, so the home title names the brand itself.
  return pageMetadata(locale, "/", `${getSettings().companyName} · ${copy.seo.home.title}`, copy.seo.home.description);
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await resolveLocale(params);
  const copy = getBundle(locale);
  // Everything on this page comes from the CMS. `copy` only supplies interface labels.
  const [home, programs, testimonials, articles, nextExpo, heroAds, hidden] = await Promise.all([
    getHomeContent(),
    getPrograms(locale),
    getTestimonials(),
    getPublishedArticles(3),
    getNextExpo(),
    getSponsors(locale, "home-hero"),
    getEmptySections(),
  ]);
  return <HomeView locale={locale} copy={copy} home={home} programs={programs} testimonials={testimonials} articles={articles} nextExpo={nextExpo} heroAds={heroAds} hidden={hidden} />;
}
