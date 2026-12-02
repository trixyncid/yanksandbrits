import { WhatsappIcon } from "@/components/layout/social-icons";
import { WhatsappButton } from "@/components/layout/trackers";
import { FaqExplorer } from "@/components/sections/faq-explorer";
import { ClosePanel, closePrimary, closeSecondary } from "@/components/sections/story-parts";
import { JsonLd } from "@/components/seo/json-ld";
import type { Bundle } from "@/content/types";
import type { Locale } from "@/i18n/routing";
import { messageFor, whatsappHref } from "@/lib/content";
import type { Faq } from "@/lib/faqs/schema";
import { localePath } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/section";
import Link from "next/link";

/** The FAQ page: questions from the CMS, searchable and grouped by topic. */
export function FaqView({ locale, copy, faqs }: { locale: Locale; copy: Bundle; faqs: Faq[] }) {
  const consult = `${localePath(locale, "/contact")}#form`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: copy.footer.faq, path: "/faq" },
  ];
  const wa = whatsappHref(messageFor(copy.whatsapp.pageText, { page: copy.footer.faq }));
  const topics = new Set(faqs.map((faq) => faq.category)).size;

  return (
    <>
      {faqs.length ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })),
          }}
        />
      ) : null}

      <PageHeader locale={locale} crumbs={crumbs} eyebrow={copy.faqIntro.eyebrow} title={copy.faqIntro.title} body={copy.faqIntro.body}>
        {faqs.length ? (
          <p className="mt-6 rounded-full border border-line bg-white px-4 py-1.5 text-sm text-muted">
            <span className="font-semibold text-ink tabular-nums">{faqs.length}</span> answers across <span className="font-semibold text-ink tabular-nums">{topics}</span> topic{topics === 1 ? "" : "s"}
          </p>
        ) : null}
      </PageHeader>

      <section className="bg-white">
        <div className="mx-auto w-full max-w-3xl px-5 pt-16 md:px-8 md:pt-24">
          <FaqExplorer
            faqs={faqs}
            empty={<p className="mx-auto max-w-[52ch] rounded-3xl border border-line bg-surface p-8 text-center text-lg leading-8 text-muted">Answers are being written. Until then, ask us anything on WhatsApp or through the form.</p>}
          />
        </div>
      </section>

      <ClosePanel
        title="Still have a question?"
        body="A counsellor answers on WhatsApp within one business day."
        promises={copy.contact.promises}
        actions={
          <>
            <WhatsappButton href={wa} fallbackHref={consult} label="Ask on WhatsApp" page="faq" className={closePrimary}>
              <WhatsappIcon className="size-4" />
              Ask on WhatsApp
            </WhatsappButton>
            <Link href={consult} className={closeSecondary}>
              {copy.nav.cta}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </>
        }
      />
    </>
  );
}
