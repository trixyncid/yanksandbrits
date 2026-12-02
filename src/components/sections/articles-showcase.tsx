import { SectionIntro } from "@/components/layout/section";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import type { ArticleSummary } from "@/lib/articles";
import type { Locale } from "@/i18n/routing";
import { localePath } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const dateLabel = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(iso));

/** The newest published articles from the CMS. The heading comes from the Homepage editor. */
export function ArticlesShowcase({ locale, intro, articles }: { locale: Locale; intro: { eyebrow: string; title: string; more: string; viewAll: string }; articles: ArticleSummary[] }) {
  return (
    <section id="articles" className="bg-white">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 md:px-8 md:py-28">
        <Reveal>
          <SectionIntro center
            eyebrow={intro.eyebrow}
            title={intro.title}
            aside={
              <Link href={localePath(locale, "/articles")} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand underline-offset-4 hover:underline">
                {intro.viewAll}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            }
          />
        </Reveal>

        <Stagger as="ul" className={`mt-14 grid gap-5 ${articles.length === 1 ? "mx-auto max-w-md" : articles.length === 2 ? "mx-auto max-w-4xl md:grid-cols-2" : "md:grid-cols-3"}`}>
          {articles.map((article) => (
            <StaggerItem key={article.slug} as="li" className="h-full">
              <Link href={localePath(locale, `/articles/${article.slug}`)} className="group flex h-full flex-col rounded-3xl border border-line bg-white p-2.5 transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-[0_24px_50px_rgb(37_60_161/0.12)]" aria-label={`${intro.more}: ${article.title}`}>
                {article.coverImage ? (
                  <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-sand">
                    <Image src={article.coverImage} alt={article.coverAlt} fill className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" sizes="(min-width: 768px) 33vw, 100vw" />
                  </div>
                ) : null}
                <div className="px-3 pt-4 pb-3">
                <p className="text-sm text-muted">
                  <time dateTime={article.publishedAt}>{dateLabel(article.publishedAt)}</time>
                  {article.author ? ` · ${article.author}` : null}
                </p>
                <h3 className="mt-2 font-display text-2xl leading-snug text-ink group-hover:text-brand">{article.title}</h3>
                {article.excerpt ? <p className="mt-2 line-clamp-2 text-[0.95rem] leading-6 text-muted">{article.excerpt}</p> : null}
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
