import { JsonLd } from "@/components/seo/json-ld";
import { getPublishedArticle, getPublishedArticles } from "@/lib/articles";
import { getBundle } from "@/lib/content";
import { resolveLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo/metadata";
import { localePath } from "@/lib/utils";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/section";
import { ClosePanel, closePrimary } from "@/components/sections/story-parts";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type Params = Promise<{ locale: string; slug: string }>;

// With Cache Components an empty list is a build error, so before the first article is published
// this returns a placeholder slug, which finds no article and renders the 404 page.
export async function generateStaticParams() {
  const articles = await getPublishedArticles();
  return articles.length ? articles.map((article) => ({ locale: "en", slug: article.slug })) : [{ locale: "en", slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  const article = await getPublishedArticle(slug);
  if (!article) return {};
  const metadata = pageMetadata(locale, `/articles/${article.slug}`, article.seoTitle || article.title, article.seoDescription || article.excerpt);
  return {
    ...metadata,
    ...(article.coverImage ? { openGraph: { ...metadata.openGraph, type: "article", images: [{ url: article.coverImage }] } } : {}),
    ...(article.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

const dateLabel = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(iso));

// Articles published after a build are not in generateStaticParams, so the slug is read inside a
// boundary and those pages stream in behind a skeleton (same as program pages).
export default function ArticlePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <ArticleContent params={params} />
    </Suspense>
  );
}

async function ArticleContent({ params }: { params: Params }) {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  const article = await getPublishedArticle(slug);
  if (!article) notFound();
  const copy = getBundle(locale);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: copy.nav.articles, path: "/articles" },
    { name: article.title, path: `/articles/${article.slug}` },
  ];

  const byline = (
    <p className={`mt-8 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm ${article.coverImage ? "text-white/80" : "justify-center text-muted"}`}>
      {article.author ? <span className={`font-semibold ${article.coverImage ? "text-white" : "text-ink"}`}>{article.author}</span> : null}
      {article.author ? <span aria-hidden="true">·</span> : null}
      <time dateTime={article.publishedAt}>{dateLabel(article.publishedAt)}</time>
      <span aria-hidden="true">·</span>
      <span>{article.readingTime} min read</span>
    </p>
  );

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title,
          ...(article.excerpt ? { description: article.excerpt } : {}),
          datePublished: article.publishedAt,
          ...(article.author ? { author: { "@type": "Person", name: article.author } } : {}),
          ...(article.coverImage ? { image: article.coverImage } : {}),
        }}
      />

      {/* The cover becomes the banner; without one, the pale band. PageHeader also emits the breadcrumb JSON-LD. */}
      <PageHeader
        locale={locale}
        crumbs={crumbs}
        eyebrow={article.category || undefined}
        title={article.title}
        body={article.excerpt || undefined}
        image={article.coverImage ? { src: article.coverImage, alt: article.coverAlt } : undefined}
      >
        {byline}
      </PageHeader>

      <article className="bg-white px-5 pt-14 md:px-8 md:pt-20">
        {/* Rendered on save from the editor's sanitised document (see src/lib/cms/articles.ts). */}
        <div className="article-prose mx-auto w-full max-w-[42rem] md:text-lg" dangerouslySetInnerHTML={{ __html: article.contentHtml }} />
        <div className="mx-auto mt-12 w-full max-w-[42rem] border-t border-line pt-6">
          <Link href={localePath(locale, "/articles")} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent-soft px-5 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white">
            <ArrowLeft className="size-4" aria-hidden="true" />
            {copy.nav.articles}
          </Link>
        </div>
      </article>

      <ClosePanel
        title="Questions about your own plan? Talk to a counsellor."
        body={copy.finalCta.body}
        promises={copy.contact.promises}
        actions={
          <Link href={`${localePath(locale, "/contact")}#form`} className={closePrimary}>
            {copy.nav.cta}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      />
    </>
  );
}

function ArticleSkeleton() {
  return (
    <div className="bg-surface px-5 pt-14 pb-24 md:px-8" aria-busy="true">
      <div className="mx-auto w-full max-w-3xl animate-pulse space-y-5">
        <div className="h-4 w-24 rounded bg-sand" />
        <div className="h-24 rounded-md bg-sand" />
        <div className="h-12 rounded-md bg-sand" />
        <div className="h-72 rounded-3xl bg-sand" />
      </div>
    </div>
  );
}
