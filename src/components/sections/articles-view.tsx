import { PageHeader } from "@/components/layout/section";
import { ClosePanel, closePrimary } from "@/components/sections/story-parts";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import type { Bundle } from "@/content/types";
import type { Locale } from "@/i18n/routing";
import type { ArticleSummary } from "@/lib/articles";
import { localePath } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const dateLabel = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(iso));

function Byline({ article }: { article: ArticleSummary }) {
  return (
    <p className="text-sm text-muted">
      <time dateTime={article.publishedAt}>{dateLabel(article.publishedAt)}</time>
      {article.author ? ` · ${article.author}` : null}
      {article.category ? ` · ${article.category}` : null}
    </p>
  );
}

/** Published articles from the CMS, newest first. */
export function ArticlesView({ locale, copy, articles }: { locale: Locale; copy: Bundle; articles: ArticleSummary[] }) {
  const consult = `${localePath(locale, "/contact")}#form`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: copy.nav.articles, path: "/articles" },
  ];
  const labels = {
    categories: "Topics",
    empty: "No articles yet. New writing will appear here.",
    next: "Have a question an article does not answer?",
    nextBody: "Ask about scores, campuses, or pathways. A counsellor will answer it for your situation.",
    featured: "Featured",
  };
  // Topics come from the articles themselves, so the list never names one with nothing in it.
  const cats = [...new Set(articles.map((article) => article.category).filter(Boolean))];
  const [featured, ...rest] = articles;
  const href = (slug: string) => localePath(locale, `/articles/${slug}`);

  return (
    <>
      <PageHeader locale={locale} crumbs={crumbs} eyebrow={copy.articlesPage.eyebrow} title={copy.articlesPage.title} body={copy.articlesPage.body}>
        {cats.length ? (
          <ul className="mt-8 flex flex-wrap justify-center gap-2" aria-label={labels.categories}>
            {cats.map((cat) => (
              <li key={cat} className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-semibold text-ink">
                {cat}
              </li>
            ))}
          </ul>
        ) : null}
      </PageHeader>

      <section className="bg-white">
        <div className="mx-auto w-full max-w-6xl px-5 pt-20 md:px-8 md:pt-24">
          {articles.length === 0 ? <p className="mx-auto max-w-[48ch] text-center text-lg leading-8 text-muted">{labels.empty}</p> : null}

          {featured ? (
            <Reveal>
              <article className="group relative grid gap-8 rounded-3xl border border-line bg-white p-2.5 transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-[0_24px_50px_rgb(37_60_161/0.12)] lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-10">
                {featured.coverImage ? (
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-sand">
                    <Image
                      src={featured.coverImage}
                      alt={featured.coverAlt}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      sizes="(min-width: 1024px) 60vw, 100vw"
                    />
                  </div>
                ) : null}
                <div className={featured.coverImage ? "px-4 pb-6 lg:px-2 lg:pr-8 lg:pb-0" : "p-6 md:p-10"}>
                  <span className="inline-flex rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold tracking-[0.08em] text-brand uppercase">{labels.featured}</span>
                  <h2 className="mt-4 text-[clamp(1.85rem,1.2rem+1.6vw,2.6rem)] leading-[1.1] text-balance">
                    {/* The whole card is the link. */}
                    <Link href={href(featured.slug)} className="after:absolute after:inset-0 group-hover:text-brand">
                      {featured.title}
                    </Link>
                  </h2>
                  {featured.excerpt ? <p className="mt-4 text-lg leading-8 text-muted">{featured.excerpt}</p> : null}
                  <div className="mt-5">
                    <Byline article={featured} />
                  </div>
                  <span className="mt-6 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-accent-soft px-5 text-sm font-semibold text-brand">
                    Read article
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </div>
              </article>
            </Reveal>
          ) : null}

          {rest.length ? (
            <Stagger as="ul" className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((article) => (
                <StaggerItem key={article.slug} as="li" className="h-full">
                  <article className="group relative flex h-full flex-col rounded-3xl border border-line bg-white p-2.5 transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-[0_24px_50px_rgb(37_60_161/0.12)]">
                    {article.coverImage ? (
                      <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-sand">
                        <Image src={article.coverImage} alt={article.coverAlt} fill className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" />
                      </div>
                    ) : null}
                    <div className="flex flex-1 flex-col px-3 pt-4 pb-3">
                      <Byline article={article} />
                      <h3 className="mt-2 font-display text-xl leading-snug text-ink transition-colors group-hover:text-brand">
                        <Link href={href(article.slug)} className="after:absolute after:inset-0">
                          {article.title}
                        </Link>
                      </h3>
                      {article.excerpt ? <p className="mt-2 line-clamp-2 text-[0.95rem] leading-6 text-muted">{article.excerpt}</p> : null}
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </Stagger>
          ) : null}
        </div>
      </section>

      <ClosePanel
        title={labels.next}
        body={labels.nextBody}
        promises={copy.contact.promises}
        actions={
          <Link href={consult} className={closePrimary}>
            {copy.nav.cta}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      />
    </>
  );
}
