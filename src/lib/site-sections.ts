import { getExpos } from "@/lib/expos";
import { getFaqs } from "@/lib/faqs";
import { getStories } from "@/lib/stories";

/**
 * CMS-fed pages that have nothing published yet. They stay reachable by URL but are left out of the
 * menu, footer, home page, and sitemap, so visitors never land on a "coming soon" page. Each loader
 * is cached by tag, so a page reappears on its own once an editor publishes content for it.
 */
export async function getEmptySections(): Promise<Set<string>> {
  const [faqs, expos, stories] = await Promise.all([getFaqs(), getExpos(), getStories()]);
  const counts: Record<string, number> = { "/faq": faqs.length, "/expo": expos.length, "/success-stories": stories.length };
  return new Set(Object.keys(counts).filter((path) => counts[path] === 0));
}
