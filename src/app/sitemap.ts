import { getPublishedArticles } from "@/lib/articles";
import { getSettings } from "@/lib/content";
import { getPrograms } from "@/lib/programs";
import { staticPaths } from "@/lib/seo/routes";
import { getEmptySections } from "@/lib/site-sections";
import { getStories } from "@/lib/stories";
import type { MetadataRoute } from "next";

// Static pages plus every published program, article, and story in the CMS.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = getSettings();
  const [programs, articles, stories, hidden] = await Promise.all([getPrograms("en"), getPublishedArticles(), getStories(), getEmptySections()]);
  const url = (path: string) => `${settings.siteUrl}${path === "/" ? "" : path}`;
  return [
    ...staticPaths.filter((path) => !hidden.has(path)).map((path) => ({ url: url(path) })),
    ...programs.map((program) => ({ url: url(`/programs/${program.slug}`) })),
    ...articles.map((article) => ({ url: url(`/articles/${article.slug}`), lastModified: new Date(article.publishedAt) })),
    ...stories.map((story) => ({ url: url(`/success-stories/${story.slug}`) })),
  ];
}
