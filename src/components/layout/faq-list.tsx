"use client";

import { track } from "@/lib/analytics/track";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";

export function FaqList({ items }: { items: { id: string; question: string; answer: string; paragraphs?: string[] }[] }) {
  return (
    <Accordion.Root
      type="single"
      collapsible
      className="grid gap-3"
      onValueChange={(value) => {
        if (value) track({ name: "faq_expand", id: value });
      }}
    >
      {items.map((item) => (
        <Accordion.Item key={item.id} value={item.id} className="rounded-2xl border border-line bg-white px-5 transition-shadow data-[state=open]:shadow-[0_16px_40px_rgb(25_27_34/0.06)]">
          <Accordion.Header>
            <Accordion.Trigger className="group flex min-h-14 w-full items-center justify-between gap-4 py-5 text-left text-base font-semibold transition-colors sm:text-lg hover:text-brand data-[state=open]:text-brand">
              {item.question}
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-soft text-brand">
                <ChevronDown className="size-4 transition-transform duration-200 group-data-[state=open]:rotate-180" aria-hidden="true" />
              </span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="accordion-content overflow-hidden">
            <div className="grid max-w-[64ch] gap-3 pb-5 text-base leading-7 text-muted">
              {(item.paragraphs ?? [item.answer]).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
