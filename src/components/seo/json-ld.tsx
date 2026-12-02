// `<` is escaped so CMS text such as "</script>" can never end the tag and run as code.
export const jsonLdHtml = (data: Record<string, unknown>) => JSON.stringify(data).replace(/</g, "\\u003c");

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(data) }} />;
}
