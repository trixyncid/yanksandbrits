"use client";

import { submitLead } from "@/actions/lead";
import { ThankYou, withName } from "@/components/forms/thank-you";
import { Turnstile } from "@/components/forms/turnstile";
import { Button } from "@/components/ui/button";
import type { Bundle } from "@/content/types";
import type { Locale } from "@/i18n/routing";
import { readAttribution } from "@/lib/analytics/attribution";
import { track } from "@/lib/analytics/track";
import { localePath } from "@/lib/utils";
import { leadSchema } from "@/lib/validation/lead";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

type Values = z.input<typeof leadSchema>;

export function LeadForm({
  locale,
  copy,
  programs,
  whatsappHref,
  defaultPrograms = [],
  bare = false,
  origin = "contact",
  footer,
}: {
  locale: Locale;
  copy: Bundle["form"];
  programs: { slug: string; name: string }[];
  whatsappHref: string | null;
  defaultPrograms?: string[];
  /** Drops the card chrome and title, for use inside a dialog that has its own. */
  bare?: boolean;
  /** Which form this is, recorded on the lead: the Contact page, or the popup before WhatsApp. */
  origin?: "contact" | "whatsapp";
  footer?: ReactNode;
}) {
  const [status, setStatus] = useState<"sent" | "error" | null>(null);
  const [sentName, setSentName] = useState("");
  const [started, setStarted] = useState(false);
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0);
  // The Contact form and the WhatsApp popup can be on one page, so ids must be unique.
  const id = useId();
  const form = useForm<Values>({
    resolver: zodResolver(leadSchema),
    defaultValues: { locale, name: "", whatsapp: "", programs: defaultPrograms, consent: false, website: "" },
  });

  function markStart() {
    if (started) return;
    setStarted(true);
    track({ name: "lead_form_start" });
  }

  async function onSubmit(values: Values) {
    // A dropped connection throws instead of returning, and must still show the error, not a dead button.
    const result = await submitLead({ ...values, locale, origin, attribution: readAttribution(), turnstileToken: token }).catch(() => ({ ok: false as const }));
    track({ name: "lead_form_submit", status: result.ok ? "success" : "failure" });
    if (!result.ok) {
      setStatus("error");
      setAttempt((value) => value + 1);
      return;
    }
    setSentName(values.name);
    setStatus("sent");
  }

  // The popup's visitors came for a chat, so the thank-you then opens WhatsApp for them.
  if (status === "sent") {
    return <ThankYou copy={copy} name={sentName} whatsappHref={withName(whatsappHref, copy.whatsappNameLine, sentName)} redirect={origin === "whatsapp"} />;
  }

  const error = form.formState.errors;
  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className={bare ? undefined : "rounded-3xl border border-line bg-white p-6 shadow-[0_24px_60px_rgb(25_27_34/0.08)] md:p-8"}
      noValidate
    >
      {bare ? null : <h2 className="font-display text-3xl leading-tight">{copy.title}</h2>}
      <div className={bare ? "grid gap-4" : "mt-6 grid gap-4"}>
        <label className="grid gap-2 text-sm font-semibold" htmlFor={`${id}-name`}>
          {copy.name}
          <input
            id={`${id}-name`}
            className="min-h-12 rounded-xl border border-line bg-white px-4 text-base font-normal transition-colors outline-none hover:border-ink/30 focus:border-brand focus:ring-2 focus:ring-brand/20 aria-[invalid=true]:border-danger"
            autoComplete="name"
            aria-invalid={Boolean(error.name)}
            aria-describedby={error.name ? `${id}-name-error` : undefined}
            {...form.register("name", { onChange: markStart })}
          />
          {error.name ? (
            <span id={`${id}-name-error`} className="font-normal text-danger" role="alert">
              {copy.errors.name}
            </span>
          ) : null}
        </label>
        <label className="grid gap-2 text-sm font-semibold" htmlFor={`${id}-wa`}>
          {copy.whatsapp}
          <input
            id={`${id}-wa`}
            className="min-h-12 rounded-xl border border-line bg-white px-4 text-base font-normal transition-colors outline-none hover:border-ink/30 focus:border-brand focus:ring-2 focus:ring-brand/20 aria-[invalid=true]:border-danger"
            inputMode="tel"
            autoComplete="tel"
            aria-invalid={Boolean(error.whatsapp)}
            aria-describedby={error.whatsapp ? `${id}-wa-error` : undefined}
            {...form.register("whatsapp")}
          />
          {error.whatsapp ? (
            <span id={`${id}-wa-error`} className="font-normal text-danger" role="alert">
              {copy.errors.whatsapp}
            </span>
          ) : null}
        </label>
        <fieldset>
          <legend className="text-sm font-semibold">{copy.programs}</legend>
          <p className="mt-1 text-sm text-muted">{copy.programsHint}</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {programs.map((program) => (
              <label
                key={program.slug}
                className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line bg-white px-3.5 text-base font-normal transition-colors hover:border-ink/30 has-[:checked]:border-brand has-[:checked]:bg-accent-soft has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand"
              >
                <input type="checkbox" value={program.slug} className="size-5 shrink-0 accent-brand" {...form.register("programs")} />
                {program.name}
              </label>
            ))}
          </div>
          {error.programs ? (
            <span className="mt-2 block text-sm text-danger" role="alert">
              {copy.errors.programs}
            </span>
          ) : null}
        </fieldset>
        <label className="flex items-start gap-3 text-sm leading-6">
          <input type="checkbox" className="mt-1 size-5 shrink-0 accent-brand" {...form.register("consent")} />
          <span>
            {copy.consent}{" "}
            <Link href={localePath(locale, "/privacy")} className="font-semibold underline">
              {"Read the policy"}
            </Link>
          </span>
        </label>
        {error.consent ? (
          <span className="text-sm text-danger" role="alert">
            {copy.errors.consent}
          </span>
        ) : null}
        <label className="absolute left-[-9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
          Website
          <input tabIndex={-1} autoComplete="off" {...form.register("website")} />
        </label>
        <Turnstile onToken={setToken} resetKey={attempt} />
        {status === "error" ? (
          <p className="text-sm text-danger" role="alert">
            {copy.errorBody}
            {whatsappHref ? (
              <>
                {" "}
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                  {copy.whatsappCta}
                </a>
              </>
            ) : null}
          </p>
        ) : null}
        <Button type="submit" className="w-full shadow-[0_10px_30px_rgb(37_60_161/0.25)]" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? copy.sending : origin === "whatsapp" && whatsappHref ? copy.submitWhatsapp : copy.submit}
        </Button>
        {footer}
      </div>
    </form>
  );
}
