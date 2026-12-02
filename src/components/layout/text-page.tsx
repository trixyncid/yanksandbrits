import { FaqList } from "@/components/layout/faq-list";
import { Container, PageHeader } from "@/components/layout/section";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import type { Locale } from "@/i18n/routing";
import type { ReactNode } from "react";

export function TextPage({
  locale,
  eyebrow,
  title,
  body,
  blocks = [],
  crumbs,
  children,
  draft,
  wide = false,
}: {
  locale: Locale;
  eyebrow: string;
  title: string;
  body: string;
  blocks?: { heading: string; body: string }[];
  crumbs: { name: string; path: string }[];
  children?: ReactNode;
  draft?: string;
  wide?: boolean;
}) {
  return (
    <article className="bg-white">
      <PageHeader locale={locale} crumbs={crumbs} eyebrow={eyebrow} title={title} body={body}>
        {draft ? <p className="mt-8 max-w-[60ch] rounded-2xl border border-brand/20 bg-white px-5 py-3 text-sm leading-6 font-semibold text-brand">{draft}</p> : null}
      </PageHeader>
      {/* Legal text sits in one card with a readable measure. */}
      <Container narrow={!wide} className="py-16 md:py-24">
        <Stagger className="divide-y divide-line rounded-3xl border border-line bg-white px-6 shadow-[0_24px_60px_rgb(25_27_34/0.06)] empty:hidden md:px-10" delay={0.05}>
          {blocks.map((block) => (
            <StaggerItem key={block.heading} as="div">
              <section className="py-8">
                <h2 className="text-2xl leading-tight">{block.heading}</h2>
                <p className="mt-3 text-[1.05rem] leading-8 text-muted">{block.body}</p>
              </section>
            </StaggerItem>
          ))}
        </Stagger>
        {children ? <Reveal>{children}</Reveal> : null}
      </Container>
    </article>
  );
}

export function FaqBlock({ items }: { items: { id: string; question: string; answer: string }[] }) {
  return (
    <div className="mt-10">
      <FaqList items={items} />
    </div>
  );
}
