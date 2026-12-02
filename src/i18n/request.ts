import { getRequestConfig } from "next-intl/server";
import { routing, type Locale } from "./routing";

function isLocale(value: string | undefined): value is Locale {
  return routing.locales.some((locale) => locale === value);
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = isLocale(requested) ? requested : routing.defaultLocale;

  return {
    locale,
    // Page copy comes from src/content and the CMS, not next-intl catalogs.
    messages: {},
  };
});
